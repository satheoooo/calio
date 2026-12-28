import {monotonic} from '../core/scope.js';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import Pango from 'gi://Pango';
import {Slider} from 'resource:///org/gnome/shell/ui/slider.js';
import {clamp, duration} from '../core/model.js';
import {action, box, button, centered, icon, label, move, stack, center, redrawGlass, symbol} from '../components/ui.js';
import {musicGlass} from '../components/glass.js';
import {mascot, picture} from '../components/drawing.js';
import {lyricIndex} from '../core/lyrics.js';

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
    const text = box(true,'calio-tight',title,artist,release);
    text.x_expand = true;
    let phase = 0;
    const bars = picture('equalizer',28,() => phase);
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
    slider.style = 'color:white;-barlevel-active-background-color:white;-barlevel-background-color:rgba(255,255,255,0.25);';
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
    },box(false,'calio-tight',karaokeIcon,karaokeName));
    const actions = box(false,'calio-row',karaokeButton,player);
    const playback = box(true,'calio-music-controls',progress,
        centered(box(false,'calio-music-transport',prev,play,next,bars)),centered(actions));
    playback.x_expand = true;
    const musicSide = box(true,'calio-music-side',track,playback);
    musicSide.x_expand = true;
    body.add_child(empty);
    const lyrics = media.lyrics;
    const lyricToggle = button('',() => app.settings.set_boolean('lyrics-online',!app.bool('lyrics-online')));
    const alternatives = button(t('Versi lain','Other versions'),() => lyrics.search());
    const lyricStatus = label('','calio-sub',true);
    const lyricRows = box(true,'calio-row');
    const lyricPrevious = label('','calio-lyric-muted');
    const lyricCurrent = label('','calio-lyric-current');
    const lyricNext = label('','calio-lyric-muted');
    const verses = box(true,'calio-row',lyricPrevious,lyricCurrent,lyricNext);
    const plain = label('','calio-sub');
    for (const line of [lyricPrevious,lyricCurrent,lyricNext,plain]) {
        line.clutter_text.line_wrap = true;
        line.clutter_text.line_wrap_mode = Pango.WrapMode.WORD_CHAR;
        line.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
    }
    const lyricPanel = box(true,'calio-lyrics',box(false,'calio-row',lyricStatus,alternatives),verses,plain,lyricRows);
    const privacy = label(t('Lirik daring mengirim judul, artis, album dan durasi ke LRCLIB.',
        'Online lyrics send title, artist, album and duration to LRCLIB.'),'calio-sub');
    privacy.clutter_text.line_wrap = true;
    privacy.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
    const lyricSide = box(true,'calio-row',lyricPanel,privacy,lyricToggle);
    const lyricScroll = new St.ScrollView({child:lyricSide,overlay_scrollbars:true,reactive:true,track_hover:true,
        hscrollbar_policy:St.PolicyType.NEVER,vscrollbar_policy:St.PolicyType.AUTOMATIC,
        style_class:'calio-karaoke-scroll',style:'max-height:320px;',x_expand:true});
    const columns = box(false,'calio-music-columns',musicSide,lyricScroll);
    body.add_child(columns);
    scope.cleanup.push(() => {
        musicGlass(island,null);
        island.resize();
    });
    function layout() {
        const width = island.resize(karaoke ? Math.max(960,island.width) : island.width);
        const sideBySide = island.wide && !karaoke;
        musicSide.orientation = sideBySide ? Clutter.Orientation.HORIZONTAL : Clutter.Orientation.VERTICAL;
        musicSide.layout_manager.homogeneous = sideBySide;
        musicSide.style = karaoke ? 'width:'+Math.min(352,Math.floor((width-72)*.42))+'px;' : '';
        musicSide.x_expand = !karaoke;
        lyricScroll.visible = karaoke;
        karaokeName.text = karaoke ? t('Kembali','Back') : 'Karaoke';
        karaokeIcon.icon_name = karaoke ? 'go-previous-symbolic' : 'audio-input-microphone-symbolic';
        karaokeButton.accessible_name = karaoke ? t('Kembali ke pemutar','Back to player') : 'Karaoke';
        lyricPanel.style = 'background-color:transparent;padding:0;';
        lyricCurrent.style = karaoke ? 'font-size:22px;' : '';
        showLyrics();
    }
    function lyricPosition() {
        const timed = lyrics.status === 'ready' && lyrics.lines.length > 0 && media.position !== null;
        verses.visible = timed;
        plain.visible = lyrics.status === 'ready' && !timed;
        if (lyrics.status === 'ready') lyricStatus.text = timed ? t('Lirik sinkron · LRCLIB','Synced lyrics · LRCLIB') :
            t('Lirik teks · LRCLIB','Plain lyrics · LRCLIB');
        if (!timed) return;
        const index = lyricIndex(lyrics.lines,media.position/1e6);
        lyricPrevious.text = lyrics.lines[index-1]?.text.slice(0,800) ?? '';
        lyricCurrent.text = lyrics.lines[index]?.text.slice(0,800) || '♪';
        lyricNext.text = lyrics.lines[index+1]?.text.slice(0,800) ?? '';
    }
    function showLyrics() {
        const enabled = app.bool('lyrics-online');
        lyricToggle.child.text = t('Lirik','Lyrics')+' · '+(enabled ? t('Aktif','On') : t('Mati','Off'));
        lyricToggle.accessible_name = lyricToggle.child.text;
        lyricToggle.visible = !!media.info;
        privacy.visible = !enabled && !!media.info;
        lyricPanel.visible = enabled && !!media.info;
        const status = {
            metadata:t('Judul atau artis tidak tersedia.','Track title or artist unavailable.'),
            loading:t('Mencari lirik…','Finding lyrics…'),
            missing:t('Lirik belum ditemukan. Coba versi lain.','Lyrics not found. Try other versions.'),
            instrumental:t('Instrumental · tanpa lirik.','Instrumental · no lyrics.'),
            error:t('Lirik tidak dapat dimuat. Periksa koneksi.','Unable to load lyrics. Check your connection.'),
            rate:t('Penyedia sedang membatasi permintaan. Coba lagi nanti.','Provider is limiting requests. Try again later.'),
            matches:t('Pilih versi lirik · LRCLIB','Choose lyrics version · LRCLIB'),
            ready:lyrics.lines.length && media.position !== null ? t('Lirik sinkron · LRCLIB','Synced lyrics · LRCLIB') :
                t('Lirik teks · LRCLIB','Plain lyrics · LRCLIB'),
        };
        lyricStatus.text = status[lyrics.status] ?? '';
        lyricStatus.clutter_text.line_wrap = true;
        alternatives.reactive = alternatives.can_focus = !!lyrics.info && lyrics.status !== 'loading';
        alternatives.opacity = alternatives.reactive ? 255 : 100;
        plain.text = lyrics.text.slice(0,32000);
        lyricRows.destroy_all_children();
        for (const match of lyrics.matches) {
            const name = [match.trackName,match.artistName,match.albumName].filter(v => typeof v === 'string').join(' · ');
            lyricRows.add_child(button(name,() => lyrics.use(match),
                label((match.syncedLyrics ? '◷ ' : '')+name.slice(0,200),'calio-sub',true)));
        }
        lyricPosition();
    }
    let seeking = false, setting = false;
    const fallback = icon(app,'music').gicon;
    function seek() {
        const info = media.info;
        if (!slider.reactive || !info?.length || !info.id || !GLib.Variant.is_object_path(info.id)) return;
        media.call('SetPosition',new GLib.Variant('(ox)',[info.id,Math.round(slider.value*info.length)]));
    }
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
        lyricPosition();
        redrawGlass(body);
    }
    function spin() {
        if (scope.dead || !app.decor || !media.info?.playing || !body.mapped) return;
        if (vinyl.visible) vinyl.rotation_angle_z = (monotonic() * 45) % 360;
        phase = monotonic()*4;
        bars.queue_repaint();
        redrawGlass(body);
        scope.after('spin',80,spin);
    }
    const art = () => {
        cover.gicon = media.art ?? fallback;
        musicGlass(island,media.info ? media.tint : null);
        cover.visible = !!media.art;
        vinyl.visible = !media.art;
    };
    layout();
    return key => {
        if (key === 'lyrics') { showLyrics(); return; }
        if (key === 'position') { updatePosition(); return; }
        if (key === 'art') { art(); return; }
        if (!['init','media'].includes(key)) return;
        const p = media.current, data = p?.info;
        empty.visible = !data;
        track.visible = progress.visible = prev.get_parent().visible = !!data;
        columns.visible = !!data || media.list.length > 1;
        karaokeButton.visible = !!data;
        player.visible = !!p;
        player.child.text = (p?.name.split('.').slice(3).join('.') ?? '')+(media.list.length > 1 ? '  ›' : '');
        player.accessible_name = t('Pemutar ','Player ')+player.child.text;
        player.can_focus = player.reactive = media.list.length > 1;
        lyrics.load(data);
        showLyrics();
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
        const {CanControl,CanSeek,CanGoNext,CanGoPrevious,CanPause,CanPlay} = p.props;
        for (const [b,can] of [[slider,CanSeek && data.id && data.length],[prev,CanGoPrevious],[next,CanGoNext],
            [play,data.playing ? CanPause : CanPlay]]) {
            b.reactive = b.can_focus = !!(CanControl && can);
            b.opacity = b.reactive ? 255 : 120;
        }
        play.child.icon_name = 'media-playback-'+(data.playing ? 'pause' : 'start')+'-symbolic';
        play.accessible_name = data.playing ? t('Jeda','Pause') : t('Putar','Play');
        if (key === 'init') media.sync();
        updatePosition();
        vinyl.translation_x = cover.translation_x = 0;
        phase = 0;
        bars.queue_repaint();
        if (data.playing) scope.after('spin',80,spin);
        else if (app.decor) move(app,vinyl,500,{rotation_angle_z:vinyl.rotation_angle_z+12});
    };
}
