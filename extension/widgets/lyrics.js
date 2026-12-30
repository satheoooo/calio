import St from 'gi://St';
import Clutter from 'gi://Clutter';
import Pango from 'gi://Pango';
import {duration} from '../core/model.js';
import {lyricIndex} from '../core/lyrics.js';
import {action, box, button, centered, label, redrawGlass, symbol} from '../components/ui.js';

function wrapped(text, style) {
    const line = label(text,style,true);
    line.clutter_text.line_wrap = true;
    line.clutter_text.line_wrap_mode = Pango.WrapMode.WORD_CHAR;
    line.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
    return line;
}

export function lyricView(app,scope,seek) {
    const {t} = app.lang, {media} = app, {lyrics} = media;
    const status = label('','calio-heading',true);
    const versions = action(app,t('Versi lain','Other versions'),'view-list',() => lyrics.search());
    const disable = action(app,t('Matikan lirik daring','Turn off online lyrics'),'view-conceal',
        () => app.settings.set_boolean('lyrics-online',false));
    const header = box(false,'calio-row',symbol('audio-input-microphone',16),status,versions,disable);
    const message = wrapped('','calio-lyric-message');
    const enable = centered(button(t('Aktifkan lirik','Enable lyrics'),() => app.settings.set_boolean('lyrics-online',true)));
    app.island.tooltip(enable);
    const lines = box(true,'calio-verses');
    const scroll = new St.ScrollView({child:lines,overlay_scrollbars:true,reactive:true,track_hover:true,
        hscrollbar_policy:St.PolicyType.NEVER,vscrollbar_policy:St.PolicyType.AUTOMATIC,
        style_class:'calio-karaoke-scroll'});
    const panel = box(true,'calio-lyrics',header,scroll,message,enable);
    panel.x_expand = true;
    const adjustment = scroll.vadjustment;
    let source, start = 0, active, seekable;

    function follow(animate) {
        if (!active?.mapped || scope.sources.has('browse')) return;
        // Changing the text colour invalidates layout, but the line bounds stay fixed.
        const {y1,y2} = active.get_allocation_box();
        const target = (y1+y2-adjustment.page_size)/2;
        const value = Math.max(0,Math.min(target,adjustment.upper-adjustment.page_size));
        adjustment.remove_transition('value');
        if (animate && app.motion && !app.low)
            adjustment.ease(value,{duration:260,mode:Clutter.AnimationMode.EASE_OUT_CUBIC});
        else adjustment.value = value;
    }
    lines.connect('notify::allocation',() => follow(false));
    scroll.connect('scroll-event',() => {
        if (active) {
            adjustment.remove_transition('value');
            scope.after('browse',4000,() => follow(true));
        }
        return Clutter.EVENT_PROPAGATE;
    });
    scope.on(adjustment,'notify::value',() => redrawGlass(panel));
    scope.cleanup.push(() => adjustment.remove_transition('value'));

    function reset() {
        scope.stop('browse');
        scope.stop('cue');
        adjustment.remove_transition('value');
        adjustment.value = 0;
        active = source = null;
        lines.destroy_all_children();
    }

    function sync() {
        scope.stop('cue');
        if (!panel.visible || lyrics.status !== 'ready') return;
        const pos = media.position;
        const timed = lyrics.lines.length > 0 && pos !== null;
        status.text = timed ? t('Lirik sinkron · LRCLIB','Synced lyrics · LRCLIB') :
            t('Lirik teks · LRCLIB','Plain lyrics · LRCLIB');
        if (!timed) {
            if (source === lyrics.text) return;
            reset();
            source = lyrics.text;
            lines.add_child(wrapped(source.slice(0,32000),'calio-lyric-plain'));
            return;
        }
        const index = lyricIndex(lyrics.lines,pos/1e6);
        const canSeek = seek.available();
        const end = start+lines.get_n_children();
        const rebuild = source !== lyrics.lines || canSeek !== seekable || (start > 0 && index < start+4) ||
            (end < lyrics.lines.length && index >= end-4);
        if (rebuild) {
            reset();
            source = lyrics.lines;
            seekable = canSeek;
            // Bound the number of Shell actors even for unusually dense LRC files.
            start = Math.max(0,Math.min(index-90,source.length-180));
            for (const {text,time} of source.slice(start,start+180)) {
                const words = text.slice(0,800) || '•••';
                const line = wrapped(words,'calio-lyric-line');
                if (!seekable) {
                    lines.add_child(line);
                    continue;
                }
                const row = button(words,() => {
                    scope.stop('browse');
                    seek.to(time*1e6);
                },line,'calio-lyric-seek');
                app.island.tooltip(row,t('Putar dari ','Seek to ')+duration(time));
                row.x_expand = true;
                row.connect('key-focus-in',() => {
                    adjustment.clamp_page(row.y,row.y+row.height);
                });
                lines.add_child(row);
            }
        }
        const next = index < 0 ? null : lines.get_child_at_index(index-start);
        if (active !== next) {
            active?.remove_style_class_name('calio-lyric-current');
            active = next;
            active?.add_style_class_name('calio-lyric-current');
            if (!active) adjustment.value = 0;
            else if (rebuild) {
                // New rows need a first allocation even when the list height is unchanged.
                const row = active;
                const id = row.connect('notify::allocation',() => {
                    row.disconnect(id);
                    scope.after('center-verse',1,() => follow(false));
                });
            } else follow(true);
            redrawGlass(panel);
        }
        const rate = media.current.props.Rate ?? 1;
        const until = (source[index+1]?.time*1e6-pos)/rate/1000;
        if (media.info?.playing && rate > 0 && until > 0 && until < 1050)
            scope.after('cue',Math.ceil(until),sync);
    }

    function render() {
        if (!panel.visible) { reset(); return; }
        const enabled = app.bool('lyrics-online');
        const state = enabled ? lyrics.status : 'off';
        const messages = {
            off:t('Lirik daring mengirim judul, artis, album dan durasi ke LRCLIB.',
                'Online lyrics send title, artist, album and duration to LRCLIB.'),
            metadata:t('Pratinjau lirik tidak tersedia.','Lyrics preview unavailable.'),
            loading:t('Mencari lirik…','Finding lyrics…'),
            missing:t('Pratinjau lirik tidak tersedia. Coba versi lain.','Lyrics preview unavailable. Try another version.'),
            instrumental:t('Instrumental · tanpa lirik.','Instrumental · no lyrics.'),
            error:t('Lirik tidak dapat dimuat. Periksa koneksi.','Unable to load lyrics. Check your connection.'),
            rate:t('Penyedia sedang membatasi permintaan. Coba lagi nanti.','Provider is limiting requests. Try again later.'),
        };
        enable.visible = !enabled;
        disable.visible = enabled;
        versions.visible = enabled && !!lyrics.info;
        versions.reactive = versions.can_focus = state !== 'loading';
        versions.opacity = versions.reactive ? 255 : 100;
        scroll.visible = state === 'ready' || state === 'matches';
        message.visible = !scroll.visible;
        message.text = messages[state] ?? '';
        if (state === 'ready') { sync(); return; }
        reset();
        status.text = state === 'matches' ? t('Pilih versi lirik','Choose lyrics version') : t('Lirik','Lyrics');
        for (const match of lyrics.matches) {
            const name = [match.trackName,match.artistName,match.albumName].filter(v => typeof v === 'string').join(' · ');
            const choice = button(name,() => lyrics.use(match),box(false,'calio-row',
                symbol(match.syncedLyrics ? 'audio-input-microphone' : 'text-x-generic',16),
                label(name.slice(0,200),'calio-sub',true)));
            app.island.tooltip(choice,t('Pakai versi ini','Use this version'));
            lines.add_child(choice);
        }
    }
    return {panel,render,sync};
}
