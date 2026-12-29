import GLib from 'gi://GLib';
import Soup from 'gi://Soup?version=3.0';
import {Scope} from '../core/scope.js';
import {lyricLines, lyricMatch, lyricQuery} from '../core/lyrics.js';

export class Lyrics extends Scope {
    constructor(app) {
        super();
        this.app = app;
        this.session = new Soup.Session({timeout:8,
            user_agent:'Calio/'+app.metadata['version-name']+' (https://github.com/satheoooo/calio)'});
        this.clear();
        this.cleanup.push(() => { this.clear(); this.session.abort(); });
    }
    clear() {
        this.stop('request');
        this.requestScope?.destroy();
        this.requestScope = null;
        this.key = this.info = null;
        this.status = 'off';
        this.lines = [];
        this.text = '';
        this.matches = [];
    }
    load(info) {
        if (!this.app.bool('lyrics-online') || !info?.title?.trim()) {
            this.clear();
            if (this.app.bool('lyrics-online')) this.status = 'metadata';
            return;
        }
        const key = JSON.stringify([info.title,info.artist,info.album,info.length,info.youtube]);
        if (key === this.key) return;
        this.clear();
        this.key = key;
        this.info = info;
        const {title,artist} = lyricQuery(info);
        if (!title) { this.status = 'metadata'; return; }
        if (!artist || info.youtube || title !== info.title) { this.search(true); return; }
        const args = {track_name:title,artist_name:artist};
        if (info.album) args.album_name = info.album;
        if (info.length >= 1000000 && info.length <= 3600000000) args.duration = Math.round(info.length/1e6);
        this.request('/api/get',args,data => this.use(data));
    }
    use(data) {
        this.lines = lyricLines(data?.syncedLyrics);
        this.text = typeof data?.plainLyrics === 'string' ? data.plainLyrics : this.lines.map(l => l.text).join('\n');
        this.status = data?.instrumental ? 'instrumental' : this.text || this.lines.length ? 'ready' : 'missing';
        this.matches = [];
        this.app.update('lyrics');
    }
    search(automatic = false) {
        if (!this.info) return;
        const {title,artist} = lyricQuery(this.info);
        const args = {track_name:title};
        if (!automatic && artist && !this.info.youtube && title === this.info.title) args.artist_name = artist;
        this.request('/api/search',args,data => {
            const results = Array.isArray(data) ? data.filter(r => r && typeof r.trackName === 'string' &&
                ((typeof r.plainLyrics === 'string' && r.plainLyrics.trim()) ||
                    (typeof r.syncedLyrics === 'string' && r.syncedLyrics.trim()))) : [];
            if (automatic) { this.use(lyricMatch(this.info,results)); return; }
            this.matches = results.slice(0,6);
            this.status = this.matches.length ? 'matches' : 'missing';
            this.app.update('lyrics');
        });
    }
    request(path,args,done) {
        this.requestScope?.destroy();
        this.stop('request');
        this.lines = [];
        this.text = '';
        this.matches = [];
        if (Date.now() < (this.retryAt ?? 0)) {
            this.status = 'rate';
            this.app.update('lyrics');
            return;
        }
        const scope = this.requestScope = new Scope();
        this.status = 'loading';
        this.app.update('lyrics');
        const fail = status => {
            scope.destroy();
            if (path === '/api/get' && status === 'missing') { this.search(true); return; }
            this.status = status;
            this.app.update('lyrics');
        };
        this.after('request',300,() => {
            const query = Object.entries(args).map(([k,v]) => k+'='+encodeURIComponent(v)).join('&');
            const message = Soup.Message.new('GET','https://lrclib.net'+path+'?'+query);
            message.add_flags(Soup.MessageFlags.NO_REDIRECT);
            this.session.send_async(message,GLib.PRIORITY_DEFAULT,scope.cancel,(session,result) => {
                let stream;
                try { stream = session.send_finish(result); }
                catch { if (!scope.dead) fail('error'); return; }
                if (scope.dead) { stream.close_async(GLib.PRIORITY_DEFAULT,null,null); return; }
                scope.cleanup.push(() => stream.close_async(GLib.PRIORITY_DEFAULT,null,null));
                if ([429,503].includes(message.status_code)) {
                    const retry = message.response_headers.get_one('Retry-After');
                    const seconds = /^\d+$/.test(retry ?? '') ? Number(retry) : (Date.parse(retry)-Date.now())/1000;
                    this.retryAt = Date.now()+Math.max(1,Number.isFinite(seconds) ? seconds : 60)*1000*(1+Math.random()*.3);
                    fail('rate');
                    return;
                }
                if (message.status_code !== 200) { fail(message.status_code === 404 ? 'missing' : 'error'); return; }
                if (!/^application\/json\b/i.test(message.response_headers.get_one('Content-Type') ?? '')) {
                    fail('error'); return;
                }
                let size = 0;
                const chunks = [];
                const read = () => stream.read_bytes_async(16384,GLib.PRIORITY_DEFAULT,scope.cancel,(s,r) => {
                    try {
                        const bytes = s.read_bytes_finish(r);
                        if (scope.dead) return;
                        size += bytes.get_size();
                        if (size > 524288) { fail('error'); return; }
                        if (bytes.get_size()) { chunks.push(bytes.toArray()); read(); return; }
                        const buffer = new Uint8Array(size);
                        let offset = 0;
                        for (const chunk of chunks) { buffer.set(chunk,offset); offset += chunk.length; }
                        const data = JSON.parse(new TextDecoder().decode(buffer));
                        scope.destroy();
                        done(data);
                    } catch { if (!scope.dead) fail('error'); }
                });
                read();
            });
        });
    }
}
