import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Soup from 'gi://Soup?version=3.0';
import GdkPixbuf from 'gi://GdkPixbuf';
import {Scope, monotonic} from '../core/scope.js';
import {coverColor, mediaInfo} from '../core/model.js';
import {proxy, properties} from './monitor.js';
import {Lyrics} from './lyrics.js';

const PREFIX = 'org.mpris.MediaPlayer2.';
const PLAYER = PREFIX + 'Player';
const PATH = '/org/mpris/MediaPlayer2';
const BUS = 'org.freedesktop.DBus';

export class Media extends Scope {
    players = new Map();
    constructor(app) {
        super();
        this.app = app;
        this.lyrics = new Lyrics(app);
        this.cleanup.push(() => this.lyrics.destroy());
        const bus = Gio.DBus.session;
        const subscription = bus.signal_subscribe(BUS, BUS, 'NameOwnerChanged', '/org/freedesktop/DBus',
            null, Gio.DBusSignalFlags.NONE, (_c, _s, _p, _i, _n, args) => {
                const [name, old, owner] = args.deepUnpack();
                if (!name.startsWith(PREFIX)) return;
                if (old) {
                    this.players.get(name)?.destroy();
                    this.players.delete(name);
                    if (name === this.selected) this.selected = null;
                    this.choose();
                }
                if (owner) this.add(name);
            });
        this.cleanup.push(() => {
            bus.signal_unsubscribe(subscription);
            for (const p of this.players.values()) p.destroy();
            this.players.clear();
            this.clearArt();
        });
        bus.call(BUS, '/org/freedesktop/DBus', BUS, 'ListNames', null, null, Gio.DBusCallFlags.NONE, 3000,
            this.cancel, (source, result) => {
                try {
                    const [names] = source.call_finish(result).deepUnpack();
                    if (!this.dead) names.filter(n => n.startsWith(PREFIX)).forEach(n => this.add(n));
                } catch (e) { if (!this.dead) console.warn('Calio/MPRIS', e.message); }
            });
    }
    add(name) {
        if (this.players.has(name)) return;
        const item = new Scope();
        this.players.set(name, item);
        proxy(item, Gio.BusType.SESSION, name, PATH, PLAYER, p => {
            item.proxy = p;
            item.name = name;
            const refresh = () => {
                item.props = properties(p);
                const next = mediaInfo(item.props);
                if (next?.id !== item.info?.id || next?.title !== item.info?.title)
                    item.position = null;
                item.info = next;
                this.choose();
            };
            item.on(p, 'g-properties-changed', refresh);
            item.on(p, 'g-signal', (_p, _sender, signal, args) => {
                if (signal === 'Seeked') {
                    item.position = args.deepUnpack()[0];
                    item.stamp = monotonic();
                    this.app.update('position');
                }
            });
            refresh();
        });
    }
    choose() {
        const list = this.list;
        this.current = list.find(p => p.name === this.selected) ?? list.find(p => p.info?.playing) ??
            list.find(p => p.info) ?? list[0];
        if (this.current && this.app.island?.opened && ['music','home'].includes(this.app.island.tab)) this.sync();
        this.app.update('media');
    }
    get list() { return [...this.players.values()].filter(p => p.proxy?.g_name_owner); }
    get info() { return this.current?.info; }
    get position() {
        const p = this.current;
        if (!Number.isFinite(p?.position)) return null;
        const delta = p.info?.playing ? (monotonic() - p.stamp) * 1e6 * (p.props.Rate ?? 1) : 0;
        return Math.max(0, Math.min(p.info?.length || Infinity, p.position + delta));
    }
    call(method, args = null) {
        const item = this.current;
        if (!item) return;
        item.proxy.call(method, args, Gio.DBusCallFlags.NO_AUTO_START, 3500, item.cancel, (p,r) => {
            try { p.call_finish(r); }
            catch (e) {
                if (item.dead) return;
                console.warn('Calio/MPRIS ' + method, e.message);
                this.app.island?.notice('music', this.app.lang.t('Kontrol tidak tersedia', 'Control unavailable'), 2);
            }
            if (!item.dead && item === this.current) this.sync();
        });
    }
    sync() {
        const item = this.current;
        if (!item) return;
        const id = ++this.request;
        item.proxy.call('org.freedesktop.DBus.Properties.Get', new GLib.Variant('(ss)', [PLAYER, 'Position']),
            Gio.DBusCallFlags.NO_AUTO_START, 3000, item.cancel, (p,r) => {
                if (item.dead || id !== this.request) return;
                try { item.position = p.call_finish(r).recursiveUnpack()[0]; }
                catch { item.position = null; }
                item.stamp = monotonic();
                this.app.update('position');
            });
    }
    request = 0;

    clearArt() {
        this.artScope?.destroy();
        this.artScope = this.art = this.url = this.tint = null;
    }
    loadArt(url) {
        if (this.url === url) return;
        this.clearArt();
        this.url = url;
        if (!url) return;
        const scope = this.artScope = new Scope();
        const decode = stream => {
            scope.cleanup.push(() => stream.close_async(GLib.PRIORITY_DEFAULT, null, null));
            // Baca paling banyak 2 MiB, bahkan jika server tidak mengirim ukuran.
            const limit = 2 * 1024 * 1024;
            const buffer = new Gio.MemoryInputStream();
            let size = 0;
            const read = () => stream.read_bytes_async(65536, GLib.PRIORITY_DEFAULT, scope.cancel, (s,r) => {
                if (scope.dead) return;
                try {
                    const block = s.read_bytes_finish(r);
                    size += block.get_size();
                    if (size > limit) { scope.destroy(); return; }
                    if (block.get_size()) {
                        buffer.add_bytes(block);
                        read();
                        return;
                    }
                    GdkPixbuf.Pixbuf.new_from_stream_at_scale_async(buffer, 144, 144, true, scope.cancel, (_o,result) => {
                        if (scope.dead) return;
                        try {
                            const pix = GdkPixbuf.Pixbuf.new_from_stream_finish(result);
                            const [ok, png] = pix.save_to_bufferv('png', [], []);
                            if (ok) this.art = new Gio.BytesIcon({bytes: new GLib.Bytes(png)});
                            const sample = pix.scale_simple(16,16,GdkPixbuf.InterpType.BILINEAR);
                            if (ok) this.tint = coverColor(sample.get_pixels(),sample.n_channels);
                            this.app.update('art');
                        } catch { /* Sampul bersifat opsional. */ }
                        scope.destroy();
                    });
                } catch { scope.destroy(); }
            });
            read();
        };
        if (/^file:\/\/\//.test(url)) {
            const file = Gio.File.new_for_uri(url);
            file.query_info_async('standard::type,standard::size,standard::content-type', Gio.FileQueryInfoFlags.NOFOLLOW_SYMLINKS,
                GLib.PRIORITY_DEFAULT, scope.cancel, (f,r) => {
                    if (scope.dead) return;
                    try {
                        const info = f.query_info_finish(r);
                        if (info.get_file_type() !== Gio.FileType.REGULAR || info.get_size() > 2097152 ||
                            !['image/png','image/jpeg','image/webp'].includes(info.get_content_type())) return;
                        f.read_async(GLib.PRIORITY_DEFAULT, scope.cancel, (obj,result) => {
                            if (scope.dead) return;
                            try { decode(obj.read_finish(result)); } catch { scope.destroy(); }
                        });
                    } catch { scope.destroy(); }
                });
        } else if (/^https:\/\/(i\.scdn\.co|i1?\.ytimg\.com|lh3\.googleusercontent\.com)\//.test(url)) {
            const session = new Soup.Session({timeout: 6});
            const request = Soup.Message.new('GET', url);
            if (!request) return;
            request.add_flags(Soup.MessageFlags.NO_REDIRECT);
            scope.cleanup.push(() => session.abort());
            session.send_async(request, GLib.PRIORITY_DEFAULT, scope.cancel, (s,r) => {
                if (scope.dead) return;
                try {
                    const stream = s.send_finish(r);
                    if (request.status_code === 200 && /^image\/(png|jpeg|webp)\b/.test(request.response_headers.get_one('Content-Type')))
                        decode(stream);
                    else scope.destroy();
                } catch { scope.destroy(); }
            });
        }
    }
}
