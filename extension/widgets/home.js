import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Scope} from '../core/scope.js';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import Pango from 'gi://Pango';
import {blue, palette, rgb, monthGrid, elapsed, percent, duration} from '../core/model.js';
import {action, redrawGlass, box, button, label, centered, icon} from '../components/ui.js';
import {mascot, picture, paint, ink, round} from '../components/drawing.js';

function homePlayer(app,scope) {
    const {media,island,lang:{t}} = app;
    const cover = icon(app,'music',38), fallback = cover.gicon;
    const artist = label('','calio-heading',true), album = label('','calio-sub');
    const title = label('','calio-title',true);
    const text = box(true,'',artist,album);
    text.y_align = Clutter.ActorAlign.CENTER;
    text.x_expand = true;
    const head = box(true,'calio-row',box(false,'calio-row',cover,text,picture('vinyl',34)),title);
    head.x_expand = true;
    const open = button(island.names('music'),() => island.select('music'),head,'calio-link');
    const time = label('','calio-sub'), end = label('','calio-sub');
    island.tooltip(open,t('Buka musik','Open music'));
    const progress = paint(0,8,(c,w,h) => {
        const p = media.position/(media.info?.length || Infinity);
        ink(c,'FFFFFF',.3); round(c,0,3,w,3,1.5); c.fill();
        ink(c,app.accent); round(c,0,3,w*p,3,1.5); c.fill();
        c.arc(4+(w-8)*p,h/2,4,0,Math.PI*2); c.fill();
    });
    const seek = box(false,'calio-tight',time,progress,end);
    const prev = action(app,t('Sebelumnya','Previous'),'media-skip-backward',() => media.call('Previous'));
    const play = action(app,'','media-playback-start',() => media.call('PlayPause'));
    const next = action(app,t('Berikutnya','Next'),'media-skip-forward',() => media.call('Next'));
    const controls = centered(box(false,'calio-row',prev,play,next));
    const card = box(true,'calio-dashboard calio-now',open,seek,controls);
    card.reactive = true;
    card.track_hover = true;
    open.y_expand = true;
    card.x_expand = true;
    function updateTint() {
        const lift = card.hover ? 20 : 0;
        const tint = (media.tint ?? rgb(blue.primary)).map(v => Math.round(v*.48)+lift);
        const bottom = card.hover ? blue.surface : blue.background;
        card.style = 'background-gradient-direction:vertical;background-gradient-start:rgb('+tint.join(',')+');background-gradient-end:'+bottom+';';
        redrawGlass(card);
    }
    scope.on(card,'notify::hover',updateTint);
    function tick() {
        const pos = media.position, len = media.info?.length;
        seek.visible = pos != null && len > 0;
        time.text = duration(pos/1e6);
        end.text = duration(len/1e6);
        progress.queue_repaint();
        redrawGlass(card);
        scope.stop('position');
        if (seek.visible && media.info.playing) scope.after('position',1000,tick);
    }
    function render(key) {
        if (key === 'position') { tick(); return; }
        if (!['init','media','art'].includes(key)) return;
        const song = media.info;
        const props = media.current?.props;
        cover.gicon = media.art ?? fallback;
        updateTint();
        title.text = song?.title || t('Belum ada musik','No music playing');
        artist.text = song?.artist || island.names('music');
        album.text = song?.album ?? '';
        album.visible = !!album.text;
        open.accessible_name = island.names('music')+' '+title.text;
        play.accessible_name = song?.playing ? t('Jeda','Pause') : t('Putar','Play');
        play.child.icon_name = song?.playing ? 'media-playback-pause-symbolic' : 'media-playback-start-symbolic';
        for (const [b,enabled] of [[prev,props?.CanGoPrevious],[next,props?.CanGoNext],[play,song?.playing ? props?.CanPause : props?.CanPlay]]) {
            b.can_focus = b.reactive = !!(song && props?.CanControl && enabled);
            b.opacity = b.reactive ? 255 : 85;
        }
        if (key === 'init' && song) media.sync();
        tick();
    }
    return {card,render};
}

function homeInbox(app,scope) {
    const tray = Main.messageTray, {t} = app.lang;
    const count = label('','calio-count');
    const rows = box(true,'calio-row');
    const content = box(true,'calio-section',box(false,'calio-tight',icon(app,'notifications',16),
        label(app.island.names('notifications'),'calio-heading',true),count),rows);
    content.x_expand = true;
    const card = button(app.island.names('notifications'),() => app.island.select('notifications'),content,'calio-dashboard');
    let watches = new Scope();
    scope.cleanup.push(() => watches.destroy());
    const refresh = () => scope.after('inbox',50,render);
    function render() {
        watches.destroy();
        watches = new Scope();
        rows.destroy_all_children();
        const sources = tray.getSources();
        for (const s of sources) {
            watches.on(s,'notification-added',refresh);
            watches.on(s,'notification-removed',refresh);
        }
        const items = sources.flatMap(s => s.notifications ?? []).sort((a,b) =>
            (b.datetime?.to_unix() ?? 0)-(a.datetime?.to_unix() ?? 0));
        count.text = String(items.length);
        count.visible = !!items.length;
        if (!items.length) {
            rows.add_child(centered(picture('bell',40)));
            rows.add_child(centered(label(t('Semua sudah beres','All caught up'),'calio-sub')));
        }
        for (const n of items.slice(0,2))
            rows.add_child(box(true,'',label(n.title ?? '','calio-heading'),label((n.body ?? '').replace(/\s+/g,' ').slice(0,90),'calio-sub')));
        redrawGlass(card);
    }
    scope.on(tray,'source-added',refresh);
    scope.on(tray,'source-removed',() => { watches.destroy(); refresh(); });
    render();
    return card;
}

function homeMonth(app) {
    const now = new Date(), {locale} = app.lang;
    const first = app.island.dateMenu._calendar?._weekStart ?? 1;
    const month = now.toLocaleDateString(locale,{month:'long',year:'numeric'});
    const heading = label(month,'calio-heading');
    heading.style = 'color:'+app.accent+';';
    const grid = box(true,'',heading);
    grid.x_expand = true;
    const dates = monthGrid(now.getFullYear(),now.getMonth(),first);
    for (let i=-7;i<dates.length;i+=7) {
        const row = box(false,'');
        row.layout_manager.homogeneous = true;
        for (let j=0;j<7;j++) {
            const day = dates[i+j];
            const name = i<0 ? new Date(2023,0,1+(j+first)%7).toLocaleDateString(locale,{weekday:'narrow'}) : String(day ?? '');
            row.add_child(new St.Bin({x_expand:true,child:centered(label(name,day === now.getDate() ? 'calio-today' : 'calio-mini-day'))}));
        }
        grid.add_child(row);
    }
    return button(month,() => app.island.select('calendar'),grid,'calio-dashboard');
}

function greeting(hour, t) {
    if (hour < 5) return t('Masih lembur?', 'Still up?');
    if (hour < 11) return t('Selamat pagi.', 'Good morning.');
    if (hour < 15) return t('Selamat siang.', 'Good afternoon.');
    if (hour < 19) return t('Selamat sore.', 'Good evening.');
    return t('Yuk, istirahat sebentar.', 'Time for a little break.');
}

export function home(app, body, scope) {
    const {t,locale} = app.lang;
    const title = label('','calio-title'), date = label('','calio-sub');
    title.clutter_text.line_wrap = true;
    title.clutter_text.set_line_alignment(Pango.Alignment.CENTER);
    const {island} = app;
    const wide = island.wide;
    const hero = centered(box(wide,'calio-row',centered(mascot(app,scope,wide ? 86 : 60,'home')),
        box(true,'calio-tight',centered(title),centered(date))));
    if (wide) hero.style = 'width:198px;';
    const compact = island.width < 450;
    const cards = box(!wide && island.width < 670,'calio-row');
    const player = island.tabs.includes('music') ? homePlayer(app,scope) : null;
    if (player) cards.add_child(player.card);
    const side = box(compact,'calio-row');
    side.layout_manager.homogeneous = true;
    if (island.tabs.includes('notifications')) side.add_child(homeInbox(app,scope));
    if (island.tabs.includes('calendar')) side.add_child(homeMonth(app));
    if (side.get_n_children()) {
        for (const card of side.get_children()) {
            card.x_expand = true;
            card.x_align = card.y_align = Clutter.ActorAlign.FILL;
            card.child.y_align = Clutter.ActorAlign.CENTER;
        }
        if (cards.orientation === Clutter.Orientation.HORIZONTAL && player)
            side.style = 'width:'+(side.get_n_children() * (wide && island.width < 820 ? 154 : 176))+'px;';
        else side.x_expand = true;
        cards.add_child(side);
    }
    const stats = box(false,'calio-tight'), shortcuts = box(compact,'calio-row',stats);
    stats.layout_manager.homogeneous = true;
    stats.x_expand = true;
    const dashboard = box(true,'calio-row',cards,shortcuts);
    dashboard.x_expand = true;
    body.add_child(box(!wide,'calio-section',hero,dashboard));
    function link(parent,key,child,style) {
        const b = button(app.island.names(key),() => app.island.select(key),child,style);
        b.x_expand = true;
        parent.add_child(b);
        return b;
    }
    function metric(key,name,glyph,color,warning = palette.warning) {
        if (!app.island.tabs.includes(key)) return null;
        const caption = label(name,'calio-sub');
        caption.visible = !compact;
        const value = label('','calio-title');
        const b = link(stats,key,box(true,'calio-tight',centered(box(false,'calio-tight',glyph,caption)),centered(value)),'calio-link');
        if (compact) b.style = 'padding:6px 0;';
        return (text,warn,subtitle = name) => {
            b.visible = !!text;
            caption.text = subtitle;
            value.text = text;
            value.style = 'color:'+(warn ? warning : color)+';';
            b.accessible_name = name+' '+text+(subtitle === name ? '' : ' '+subtitle);
        };
    }
    const cpu = metric('system','CPU',picture('cpu',18),blue.primary);
    const ram = metric('system','RAM',picture('ram',18),palette.lavender);
    const thermo = picture('temp',18,() => ({temp:app.monitor.temp,hot:app.flags.hot}));
    const heat = metric('system',t('Suhu','Temp'),thermo,palette.peach,palette.hot);
    const power = metric('battery',app.island.names('battery'),icon(app,'battery',18),palette.mint);
    const timerText = label('','calio-heading');
    if (island.tabs.includes('focus')) {
        const focus = link(shortcuts,'focus',box(false,'calio-tight',icon(app,'focus'),timerText),'calio-button');
        focus.x_expand = false;
    }
    const render = key => {
        player?.render(key);
        if (key === 'position') return;
        const now = new Date();
        const {monitor, flags, timer} = app;
        title.text = greeting(now.getHours(), t);
        date.text = now.toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
        cpu?.(percent(monitor.cpu),flags.cpu);
        ram?.(percent(monitor.ram?.pct),flags.ram);
        heat?.(monitor.temp != null ? Math.round(monitor.temp)+' °C' : '',flags.hot);
        if (heat && key === 'heat') thermo.queue_repaint();
        const battery = monitor.battery;
        power?.(battery ? percent(battery.pct) : '',flags.low,battery?.charging ? t('Mengisi','Charging') :
            battery?.time ? elapsed(battery.time,t) : undefined);
        const mode = timer.deadline !== null ? t('Tersisa','Left') : timer.left < timer.total ?
            t('Lanjut','Resume') : app.island.names('focus');
        timerText.text = mode+'  '+duration(Math.ceil(timer.remaining(Date.now())/1000));
        stats.visible = stats.get_children().some(b => b.visible);
        shortcuts.visible = stats.visible || island.tabs.includes('focus');
        cards.visible = !!cards.get_n_children();
        dashboard.visible = cards.visible || shortcuts.visible;
    };
    scope.on(app.island.dateMenu._eventSource,'changed',render);
    return render;
}
