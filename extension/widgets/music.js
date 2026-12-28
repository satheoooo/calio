import {monotonic} from '../core/scope.js';
import St from 'gi://St';
import GLib from 'gi://GLib';
import {Slider} from 'resource:///org/gnome/shell/ui/slider.js';
import {clamp, duration} from '../core/model.js';
import {box, button, centered, icon, label, move, stack, center} from '../components/ui.js';
import {mascot, picture} from '../components/drawing.js';

export function music(app,body,scope) {
    const {t} = app.lang, media = app.media;
    const vinyl = picture('vinyl',88);
    vinyl.set_pivot_point(.5,.5);
    const cover = new St.Icon({icon_size:88,style_class:'calio-cover',y_align:center,x_align:center});
    const album = centered(stack(vinyl,cover));
    const title = label('','calio-title'), artist = label('','calio-sub');
    const empty = centered(box(true,'calio-row',centered(box(false,'calio-row',
        mascot(app,scope,50,'music'),picture('vinyl',56))),label(t('Belum ada musik yang diputar.','No music playing yet.'))));
    const text = box(true,'calio-tight',title,artist);
    text.x_expand = true;
    let phase = 0;
    const bars = picture('equalizer',28,() => phase);
    const player = button('',() => {
        const list = media.list;
        if (!list.length) return;
        media.selected = list[(list.indexOf(media.current)+1)%list.length].name;
        media.choose();
    });
    const transport = (name,symbol,action) => button(name,() => media.call(action),
        new St.Icon({icon_name:'media-playback-'+symbol+'-symbolic',icon_size:18}));
    const prev = transport(t('Sebelumnya','Previous'),'start','Previous');
    prev.child.icon_name = 'media-skip-backward-symbolic';
    const play = transport(t('Putar','Play'),'start','PlayPause');
    const next = transport(t('Berikutnya','Next'),'start','Next');
    next.child.icon_name = 'media-skip-forward-symbolic';
    const slider = new Slider(0);
    slider.accessible_name = t('Posisi lagu','Track position');
    const position = label('—','calio-sub'), end = label('—','calio-sub');
    const progress = box(false,'calio-row',position,slider,end);
    const controls = box(true,'calio-row',album,box(false,'calio-row',text,bars),progress,
        centered(box(false,'calio-row',prev,play,next)));
    body.add_child(empty);
    body.add_child(controls);
    body.add_child(centered(player));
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
    }
    function spin() {
        if (scope.dead || !app.decor || !media.info?.playing || !body.mapped) return;
        vinyl.rotation_angle_z = (monotonic() * 45) % 360;
        phase = monotonic()*4;
        bars.queue_repaint();
        scope.after('spin',80,spin);
    }
    const art = () => {
        cover.gicon = media.art ?? fallback;
        cover.style = media.tint ? 'background-color:'+media.tint+';' : '';
    };
    return key => {
        if (key === 'position') { updatePosition(); return; }
        if (key === 'art') { art(); return; }
        if (!['init','media'].includes(key)) return;
        const p = media.current, data = p?.info;
        empty.visible = !data;
        controls.visible = !!data;
        player.visible = !!p;
        player.child.text = (p?.name.split('.').slice(3).join('.') ?? '')+(media.list.length > 1 ? '  ›' : '');
        player.accessible_name = t('Pemutar ','Player ')+player.child.text;
        player.reactive = media.list.length > 1;
        vinyl.remove_all_transitions();
        scope.stop('spin');
        scope.stop('time');
        if (!data) {
            cover.gicon = fallback;
            title.text = artist.text = '';
            return;
        }
        title.text = data.title || t('Tanpa judul','Untitled');
        artist.text = [data.artist,data.album].filter(Boolean).join(' · ');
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
        move(app,vinyl,320,{translation_x:data.playing ? 43 : 18});
        move(app,cover,320,{translation_x:data.playing ? -18 : -6});
        phase = 0;
        bars.queue_repaint();
        if (data.playing) scope.after('spin',80,spin);
        else if (app.decor) move(app,vinyl,500,{rotation_angle_z:vinyl.rotation_angle_z+12});
    };
}
