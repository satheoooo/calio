import {monotonic} from '../core/scope.js';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import Pango from 'gi://Pango';
import {Slider} from 'resource:///org/gnome/shell/ui/slider.js';
import {clamp, duration, playerName} from '../core/model.js';
import {action, box, button, centered, icon, label, move, stack, center, redrawGlass, symbol} from '../components/ui.js';
import {musicGlass} from '../components/glass.js';
import {mascot, picture} from '../components/drawing.js';
import {lyricView} from './lyrics.js';

export function music(app,body,scope) {
    const {t} = app.lang, media = app.media, island = app.island;
    const size = island.wide ? 108 : 82;
    const vinyl = picture('vinyl',size);
    vinyl.set_pivot_point(.5,.5);
    const cover = new St.Icon({icon_size:size,style_class:'calio-cover',y_align:center,x_align:center});
    const album = centered(stack(vinyl,cover));
    const title = label('','calio-title'), artist = label(), release = label('','calio-sub');
    title.clutter_text.line_wrap = true;
    title.clutter_text.line_wrap_mode = Pango.WrapMode.WORD_CHAR;
    title.style = 'max-height:44px;';
    const empty = centered(box(true,'calio-row',centered(box(false,'calio-row',
        mascot(app,scope,50,'music'),picture('vinyl',56))),label(t('Belum ada musik yang diputar.','No music playing yet.'))));
    const source = label('','calio-heading');
    source.style = 'color:'+app.accent+';';
    const text = box(true,'calio-tight',source,title,artist,release);
    text.x_expand = true;
    let phase = 0;
    const bars = picture('equalizer',28,() => phase,app.accent);
    const player = button('',() => {
        const list = media.list;
        if (!list.length) return;
        media.selected = list[(list.indexOf(media.current)+1)%list.length].name;
        media.choose();
    });
    const prev = action(app,t('Sebelumnya','Previous'),'media-skip-backward',() => media.call('Previous'));
    const play = action(app,t('Putar','Play'),'media-playback-start',() => media.call('PlayPause'),'calio-play');
    const next = action(app,t('Berikutnya','Next'),'media-skip-forward',() => media.call('Next'));
    const slider = new Slider(0);
    slider.add_style_class_name('calio-seek');
    slider.style = 'color:white;-barlevel-height:3px;-slider-handle-radius:5px;'+
        '-barlevel-active-background-color:'+app.accent+';-barlevel-background-color:rgba(255,255,255,0.25);';
    slider.accessible_name = t('Posisi lagu','Track position');
    const position = label('—','calio-sub'), end = label('—','calio-sub');
    const progress = box(false,'calio-row',position,slider,end);
    const track = box(false,'calio-music-track',album,text);
    track.x_expand = true;
    track.y_align = center;
    text.y_align = center;
    let karaoke = false;
    const karaokeName = label('Karaoke');
    const karaokeIcon = symbol('audio-input-microphone',16);
    const karaokeButton = button('Karaoke',() => {
        karaoke = !karaoke;
        layout();
        columns.opacity = 70;
        move(app,columns,240,{opacity:255});
    },box(false,'calio-tight',karaokeIcon,karaokeName));
    for (const b of [player,karaokeButton,slider]) island.tooltip(b);
    const actions = box(false,'calio-row',karaokeButton,bars,player);
    const playback = box(true,'calio-music-controls',progress,
        centered(box(false,'calio-music-transport',prev,play,next)),centered(actions));
    playback.x_expand = true;
    const musicSide = box(true,'calio-music-side',track,playback);
    musicSide.x_expand = true;
    body.add_child(empty);
    const lyrics = media.lyrics;
    const verse = lyricView(app,scope,{available:canSeek,to:seekTo});
    const columns = box(false,'calio-music-columns',musicSide,verse.panel);
    body.add_child(columns);
    scope.cleanup.push(() => {
        musicGlass(island,null);
        island.resize();
    });
    function layout() {
        const width = island.resize(karaoke ? Math.max(960,island.width) : island.width);
        const stacked = karaoke && width < 700;
        const sideBySide = island.wide && !karaoke;
        columns.orientation = stacked ? Clutter.Orientation.VERTICAL : Clutter.Orientation.HORIZONTAL;
        musicSide.orientation = sideBySide ? Clutter.Orientation.HORIZONTAL : Clutter.Orientation.VERTICAL;
        musicSide.layout_manager.homogeneous = sideBySide;
        musicSide.style = karaoke && !stacked ? 'width:'+Math.min(352,Math.floor((width-72)*.42))+'px;' : '';
        musicSide.x_expand = !karaoke || stacked;
        musicSide.y_align = center;
        verse.panel.visible = karaoke;
        musicGlass(island,media.tint,karaoke);
        karaokeName.text = karaoke ? t('Kembali','Back') : 'Karaoke';
        karaokeIcon.icon_name = karaoke ? 'go-previous-symbolic' : 'audio-input-microphone-symbolic';
        karaokeButton.accessible_name = karaoke ? t('Kembali ke pemutar','Back to player') : 'Karaoke';
        verse.render();
    }
    let seeking = false, setting = false;
    const fallback = icon(app,'music').gicon;
    function canSeek() {
        const info = media.info;
        const props = media.current?.props;
        return !!(props?.CanControl && props.CanSeek && info?.length > 0 && info.id && GLib.Variant.is_object_path(info.id));
    }
    function seekTo(position) {
        if (!canSeek()) return;
        const {id,length} = media.info;
        media.call('SetPosition',new GLib.Variant('(ox)',[id,Math.round(clamp(position,0,length))]));
    }
    function seek() { if (media.info) seekTo(slider.value*media.info.length); }
    slider.connect('drag-begin',() => { seeking = true; });
    slider.connect('drag-end',() => { seeking = false; seek(); });
    slider.connect('notify::value',() => {
        if (!setting && !seeking) scope.after('seek',150,seek);
    });
    function updatePosition() {
        const current = media.position, len = media.info?.length;
        position.text = duration(current == null ? null : current/1e6);
        end.text = duration(len ? len/1e6 : null);
        slider.visible = current !== null && len > 0;
        if (!seeking && slider.visible) {
            setting = true;
            slider.value = clamp(current/len);
            setting = false;
        }
        scope.stop('time');
        if (media.info?.playing && current !== null) scope.after('time',1000,updatePosition);
        verse.sync();
        redrawGlass(body);
    }
    function spin() {
        if (scope.dead || !app.motion || !media.info?.playing || !body.mapped) return;
        if (app.decor && vinyl.visible) vinyl.rotation_angle_z = (monotonic() * 45) % 360;
        phase = monotonic()*4;
        bars.queue_repaint();
        redrawGlass(body);
        scope.after('spin',app.low ? 160 : 80,spin);
    }
    const art = () => {
        cover.gicon = media.art ?? fallback;
        musicGlass(island,media.info ? media.tint : null,karaoke);
        cover.visible = !!media.art;
        vinyl.visible = !media.art;
    };
    layout();
    return key => {
        if (key === 'lyrics') { verse.render(); return; }
        if (key === 'position') { updatePosition(); return; }
        if (key === 'art') { art(); return; }
        if (!['init','media'].includes(key)) return;
        const p = media.current, data = p?.info;
        empty.visible = !data;
        track.visible = progress.visible = prev.get_parent().visible = !!data;
        columns.visible = !!data || media.list.length > 1;
        karaokeButton.visible = bars.visible = !!data;
        player.visible = media.list.length > 1;
        source.text = playerName(p?.name);
        source.visible = !!source.text && !player.visible;
        player.child.text = source.text+'  ›';
        player.accessible_name = t('Ganti pemutar · ','Switch player · ')+source.text;
        player.can_focus = player.reactive = media.list.length > 1;
        lyrics.load(data);
        verse.render();
        vinyl.remove_all_transitions();
        scope.stop('spin');
        scope.stop('time');
        if (!data) {
            musicGlass(island,null);
            if (karaoke) { karaoke = false; layout(); }
            cover.gicon = fallback;
            title.text = artist.text = release.text = '';
            return;
        }
        title.text = data.title || t('Tanpa judul','Untitled');
        artist.text = data.artist || t('Artis tidak diketahui','Unknown artist');
        release.text = [data.album,data.year].filter(Boolean).join(' · ');
        release.visible = !!release.text;
        media.loadArt(data.art);
        art();
        const {CanControl,CanGoNext,CanGoPrevious,CanPause,CanPlay} = p.props;
        for (const [b,can] of [[slider,canSeek()],[prev,CanGoPrevious],[next,CanGoNext],
            [play,data.playing ? CanPause : CanPlay]]) {
            b.reactive = b.can_focus = !!(CanControl && can);
            b.opacity = b.reactive ? 255 : 120;
        }
        play.child.icon_name = 'media-playback-'+(data.playing ? 'pause' : 'start')+'-symbolic';
        play.accessible_name = data.playing ? t('Jeda','Pause') : t('Putar','Play');
        if (key === 'init') media.sync();
        updatePosition();
        vinyl.translation_x = cover.translation_x = 0;
        phase = data.playing ? 1 : 0;
        bars.queue_repaint();
        if (data.playing) scope.after('spin',80,spin);
        else if (app.decor) move(app,vinyl,260,{rotation_angle_z:vinyl.rotation_angle_z+12});
    };
}
