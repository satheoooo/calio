import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Scope} from '../core/scope.js';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import Pango from 'gi://Pango';
import {blue, rgb, monthGrid, bytes, percent, duration} from '../core/model.js';
import {action, redrawGlass, box, button, label, centered, columns, icon, move, symbol} from '../components/ui.js';
import {graph, mascot, picture, paint, ink, round} from '../components/drawing.js';

export function events(app, from, to) {
    const source = app.island.dateMenu._eventSource;
    if (!source?.hasCalendars || source.isLoading || !source.getEvents) return null;
    if (!source._curRequestBegin || !source._curRequestEnd ||
        source._curRequestBegin > from || source._curRequestEnd < to) return null;
    return source.getEvents(from,to);
}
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
    function metric(key,name,glyph,color) {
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
            value.style = 'color:'+(warn ? '#FBBF24' : color)+';';
            b.accessible_name = name+' '+text+(subtitle === name ? '' : ' '+subtitle);
        };
    }
    const cpu = metric('system','CPU',picture('cpu',18),blue.primary);
    const ram = metric('system','RAM',picture('ram',18),blue.hover);
    const heat = metric('system',t('Suhu','Temp'),picture('temp',18,() => app.monitor.temp),blue.primary);
    const power = metric('battery',app.island.names('battery'),icon(app,'battery',18),blue.hover);
    const timerText = label('','calio-heading');
    if (island.tabs.includes('focus')) {
        const focus = link(shortcuts,'focus',box(false,'calio-tight',icon(app,'focus'),timerText),'calio-button');
        focus.x_expand = false;
    }
    const render = key => {
        player?.render(key);
        if (key === 'position') return;
        const d = new Date(), h = d.getHours(), m = app.monitor;
        title.text = h < 5 ? t('Masih lembur?','Still up?') : h < 11 ? t('Selamat pagi.', 'Good morning.') :
            h < 15 ? t('Selamat siang.', 'Good afternoon.') : h < 19 ? t('Selamat sore.', 'Good evening.') :
                t('Yuk, istirahat sebentar.', 'Time for a little break.');
        date.text = d.toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
        cpu?.(percent(m.cpu),app.flags.cpu);
        ram?.(percent(m.ram?.pct),app.flags.ram);
        heat?.(m.temp != null ? Math.round(m.temp)+' °C' : '',app.flags.hot);
        const battery = m.battery;
        power?.(battery ? percent(battery.pct) : '',app.flags.low,battery?.charging ? t('Mengisi','Charging') :
            battery?.time ? elapsed(battery.time,t) : undefined);
        const timer = app.timer;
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

function elapsed(seconds,t) {
    const days = Math.floor(seconds/86400);
    return (days ? days+t(' hari ','d ') : '') + Math.floor(seconds/3600%24)+t(' j ','h ')+Math.floor(seconds/60%60)+t(' mnt','m');
}

function coreGrid(app,body) {
    const {t} = app.lang;
    const heading = label('','calio-sub');
    const grid = box(true,'calio-row',heading);
    body.add_child(grid);
    const columns = app.island.width < 400 || (app.island.wide && app.island.width < 840) ? 3 : 4;
    const cells = [];
    return cores => {
        grid.visible = !!cores.length;
        const busiest = cores.length > 16;
        heading.text = cores.length+t(' CPU logis',' logical CPUs')+
            (!cores.some(c => c.usage != null) ? t(' · Mengukur…',' · Sampling…') :
                busiest ? t(' · 12 tersibuk',' · 12 busiest') : '');
        const shown = busiest ? [...cores].sort((a,b) => (b.usage ?? -1)-(a.usage ?? -1)).slice(0,12) : cores;
        if (cells.length !== shown.length) {
            while (grid.get_n_children() > 1) grid.get_last_child().destroy();
            cells.length = 0;
            for (let i=0;i<shown.length;i+=columns) {
                const row = box(false,'calio-cores');
                row.layout_manager.homogeneous = true;
                grid.add_child(row);
                for (let j=0;j<columns;j++) {
                    if (i+j >= shown.length) { row.add_child(new St.Widget()); continue; }
                    const name = label('','calio-sub',true), value = label();
                    const cell = {name,value};
                    const meter = paint(0,4,(c,w,h) => {
                        const pct = cell.usage;
                        ink(c,'FFFFFF',.12);
                        round(c,0,0,w,h,2); c.fill();
                        if (!(pct > 0)) return;
                        ink(c,pct >= app.int('cpu-limit') ? '#FBBF24' : blue.primary);
                        round(c,0,0,w*pct/100,h,2); c.fill();
                    });
                    cell.meter = meter;
                    cells.push(cell);
                    const group = box(true,'calio-tight',box(false,'calio-tight',name,value),meter);
                    group.x_expand = true;
                    row.add_child(group);
                }
            }
        }
        shown.forEach(({id,usage},i) => {
            const cell = cells[i];
            cell.name.text = 'CPU '+id;
            cell.value.text = percent(usage);
            if (cell.usage === usage) return;
            cell.usage = usage;
            cell.meter.queue_repaint();
        });
    };
}

export function system(app,body) {
    const {t} = app.lang, m = app.monitor;
    const usage = box(true,'calio-section'), devices = box(true,'calio-section');
    columns(body,app.island.wide,usage,devices);
    const processor = label('','calio-heading');
    processor.clutter_text.line_wrap = true;
    processor.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
    usage.add_child(processor);
    const charts = box(false,'calio-charts');
    charts.layout_manager.homogeneous = true;
    usage.add_child(charts);
    const metrics = ['cpu','ram'].map((kind,i) => {
        const value = label('','calio-metric'), color = i ? blue.hover : blue.primary;
        const chart = graph(() => [m[kind+'Line']],[color],100);
        const group = box(true,'calio-tight',box(false,'calio-row',picture(kind,32),
            box(true,'',label(kind.toUpperCase(),'calio-sub'),value)),chart);
        group.x_expand = true;
        charts.add_child(group);
        return pct => {
            value.text = percent(pct);
            value.style = 'color:'+(app.flags[kind] ? '#FBBF24' : color)+';';
            chart.queue_repaint();
        };
    });
    const cores = coreGrid(app,usage);
    const temp = label('','',true), gpu = label(), uptime = label('','calio-sub');
    const thermo = picture('temp',26,() => m.temp);
    usage.add_child(box(false,'calio-tight',thermo,temp,gpu));
    const capacity = (name,kind,color) => {
        const amount = label('','calio-sub',true), available = label('','calio-sub',true), value = label();
        available.x_align = Clutter.ActorAlign.END;
        const bar = paint(0,9,(c,w,h) => {
            const pct = m[kind]?.pct;
            for (let i=0;i<32;i++) {
                ink(c,pct >= 90 ? '#FBBF24' : color,i < Math.round(pct*.32) ? 1 : .16);
                round(c,i*w/32,0,w/32-2,h,2); c.fill();
            }
        });
        const title = box(false,'calio-row',kind === 'disk' ? picture('disk',24) :
            kind === 'ram' ? picture('ram',22) : symbol('view-refresh',17),
            label(name,'calio-heading',true),value);
        const section = box(true,'calio-tight',title,bar,box(false,'calio-row',amount,available));
        devices.add_child(section);
        return () => {
            const data = m[kind];
            section.visible = kind !== 'swap' || !!data;
            value.text = percent(data?.pct);
            bar.visible = available.visible = !!data;
            amount.text = data ? bytes(data.used)+' / '+bytes(data.total) : t('Data belum tersedia','Data unavailable');
            available.text = bytes(data?.free)+t(' tersedia',' available');
        };
    };
    const ram = capacity('RAM','ram',blue.hover), swap = capacity('Swap','swap',blue.primary);
    const storage = capacity(t('Penyimpanan  /','Storage  /'),'disk',blue.hover);
    const since = box(false,'calio-row',symbol('preferences-system-time',17),uptime);
    devices.add_child(since);
    return key => {
        if (key === 'disk' || key === 'init') storage();
        if (key === 'heat' || key === 'init') {
            thermo.visible = m.temp != null;
            thermo.queue_repaint();
            temp.text = m.temp != null ? t('Suhu CPU  ','CPU temperature  ')+Math.round(m.temp)+' °C' :
                t('Suhu CPU tidak tersedia','CPU temperature unavailable');
            temp.style = app.flags.hot ? 'color:#FCA5A5;' : '';
        }
        if (key !== 'system' && key !== 'init') return;
        processor.visible = !!m.processor;
        processor.text = m.processor ?? '';
        metrics[0](m.cpu);
        metrics[1](m.ram?.pct);
        cores(m.cores);
        ram();
        swap();
        gpu.visible = m.gpu != null;
        gpu.text = 'GPU  '+percent(m.gpu);
        since.visible = Number.isFinite(m.uptime);
        if (since.visible) uptime.text = t('Aktif  ','Uptime  ')+elapsed(m.uptime,t);
    };
}

export function network(app,body) {
    const {t} = app.lang, m = app.monitor;
    const name = label('','calio-title',true), signal = label('','calio-sub');
    const offline = centered(box(true,'calio-row',centered(picture('cloud',78)),label(t('Tidak ada koneksi.','No connection.'))));
    const rates = box(false,'calio-hero');
    rates.layout_manager.homogeneous = true;
    const values = {};
    for (const key of ['down','up']) {
        const arrow = picture(key,34);
        const speed = label('','calio-heading');
        const total = label('','calio-sub');
        const b = box(false,'calio-tight',arrow,box(true,'calio-tight',label(key === 'down' ?
            t('Unduh','Download') : t('Unggah','Upload'),'calio-sub'),speed,total));
        b.x_expand = true;
        rates.add_child(b);
        values[key] = {arrow,speed,total};
    }
    const chart = graph(() => [m.downLine,m.upLine],[blue.primary,blue.hover]);
    const session = label('','calio-sub');
    const vpn = label('','calio-sub');
    const online = box(true,'calio-row');
    const peak = label('','calio-sub');
    columns(online,app.island.wide,box(true,'calio-row',box(false,'calio-row',icon(app,'network',20),name,signal),vpn,rates),
        box(true,'calio-row',peak,chart,session));
    body.add_child(offline);
    body.add_child(online);
    return key => {
        if (key !== 'network' && key !== 'init') return;
        online.visible = !!m.net;
        offline.visible = !m.net;
        if (!m.net) return;
        name.text = (m.net.wired ? 'Ethernet · ' : '') + m.net.name;
        signal.text = m.net.iface + (m.net.strength != null ? '  '+percent(m.net.strength) : '');
        for (const [direction,{arrow,speed,total}] of Object.entries(values)) {
            const rate = m.rate?.[direction];
            speed.text = rate == null ? '—' : bytes(rate)+'/s';
            total.text = bytes(m.totals?.[direction]);
            if (app.decor && rate) {
                arrow.translation_y = (direction === 'down' ? -1 : 1) * Math.min(8,Math.log10(1+rate));
                move(app,arrow,240,{translation_y:0});
            }
        }
        session.text = t('Total sejak dipantau  ','Total since monitoring began  ')+
            bytes(m.totals ? m.totals.down+m.totals.up : null);
        peak.text = m.downLine.length ? t('Puncak  ','Peak  ')+bytes(Math.max(...m.downLine,...m.upLine))+'/s' :
            t('Mengukur kecepatan…','Measuring speed…');
        vpn.visible = !!m.net.vpn;
        vpn.text = 'VPN  '+(m.net.vpn ?? '');
        chart.queue_repaint();
    };
}

export function battery(app,body,scope) {
    const {t} = app.lang, m = app.monitor;
    const wide = app.island.wide;
    const status = label('','calio-heading'), charge = label('','calio-metric'), time = label('','calio-sub');
    const pic = picture('battery',74,() => ({...m.battery,low:app.flags.low,saving:m.profile === 'power-saver'}));
    const face = mascot(app,scope,52,'battery');
    const main = centered(box(false,'calio-hero',pic,face,box(true,'calio-tight',charge,status,time)));
    main.get_last_child().y_align = Clutter.ActorAlign.CENTER;
    const details = box(!wide,'calio-section');
    details.x_expand = true;
    details.y_align = Clutter.ActorAlign.CENTER;
    body.add_child(box(!wide,'calio-section',main,details));
    const detail = (title,glyph) => {
        const text = label('','calio-heading');
        const caption = box(false,'calio-tight',glyph,label(title,'calio-sub'));
        caption.x_expand = !wide;
        const cell = box(wide,'calio-row',caption,text);
        if (wide) {
            centered(caption);
            centered(text);
            cell.x_expand = true;
        }
        details.add_child(cell);
        return value => {
            cell.visible = !!value;
            text.text = value ?? '';
        };
    };
    const health = detail(t('Kesehatan','Health'),icon(app,'system'));
    const energy = detail(t('Energi','Energy'),symbol('battery'));
    const power = detail(t('Daya','Power'),icon(app,'battery'));
    const profile = detail(t('Profil daya','Power profile'),icon(app,'settings'));
    return key => {
        if (key !== 'battery' && key !== 'init') return;
        const b = m.battery;
        pic.visible = charge.visible = !!b;
        face.visible = !b;
        const device = m.displayBattery;
        health(b?.health != null ? percent(b.health) : null);
        energy(b && device?.EnergyFull > 0 && Number.isFinite(device.Energy) ?
            device.Energy.toFixed(1)+' / '+device.EnergyFull.toFixed(1)+' Wh' : null);
        power(b?.watts ? b.watts.toFixed(1)+' W' : null);
        profile(({'power-saver':t('Hemat daya','Power saver'),balanced:t('Seimbang','Balanced'),
            performance:t('Performa','Performance')})[m.profile] ?? m.profile);
        details.visible = details.get_children().some(cell => cell.visible);
        main.x_expand = !details.visible || !wide;
        time.visible = b?.time > 0;
        if (!b) { status.text = t('Baterai tidak terdeteksi','No battery detected'); return; }
        pic.queue_repaint();
        if (app.decor && b.charging) { pic.opacity = 180; move(app,pic,260,{opacity:255}); }
        charge.text = percent(b.pct);
        status.text = b.charging ? t('Mengisi daya','Charging') : b.full ? t('Penuh','Full') :
            b.state === 2 ? t('Memakai baterai','On battery') : t('Siaga','Standby');
        time.text = (b.charging ? t('Penuh dalam ','Full in ') : t('Tersisa ','Remaining '))+
            elapsed(b.time,t);
    };
}
