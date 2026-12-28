import {bytes, percent, duration} from '../core/model.js';
import {box, button, label, centered, icon, move} from '../components/ui.js';
import {graph, mascot, picture, paint, ink, round} from '../components/drawing.js';

export function events(app, from, to) {
    const source = app.island.dateMenu._eventSource;
    if (!source?.hasCalendars || source.isLoading || !source.getEvents) return null;
    if (!source._curRequestBegin || !source._curRequestEnd ||
        source._curRequestBegin > from || source._curRequestEnd < to) return null;
    return source.getEvents(from,to);
}
export function home(app, body, scope) {
    const {t,locale} = app.lang;
    const title = label('','calio-title'), date = label('','calio-sub');
    body.add_child(box(false,'calio-hero',mascot(app,scope,68,'home'),box(true,'calio-tight',title,date)));
    const links = {};
    for (const key of ['system','music','focus','calendar']) {
        if (!app.island.tabs.includes(key)) continue;
        const l = label('','',true);
        const b = button(app.island.names(key),() => app.island.select(key),
            box(false,'calio-row',icon(app,key,16),l,label('›','calio-sub')),'calio-link');
        b.hide();
        links[key] = (text = '') => {
            b.visible = !!text;
            l.text = text;
            b.accessible_name = app.island.names(key)+' '+text;
        };
        body.add_child(b);
    }
    const render = () => {
        const d = new Date(), h = d.getHours(), m = app.monitor;
        title.text = h < 5 ? t('Masih lembur?','Still up?') : h < 11 ? t('Selamat pagi.', 'Good morning.') :
            h < 15 ? t('Selamat siang.', 'Good afternoon.') : h < 19 ? t('Selamat sore.', 'Good evening.') :
                t('Yuk, istirahat sebentar.', 'Time for a little break.');
        date.text = d.toLocaleString(locale,{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
        links.system?.('CPU  '+percent(m.cpu)+'     RAM  '+percent(m.ram?.pct)+(m.temp != null ? '     '+Math.round(m.temp)+' °C' : ''));
        links.music?.(app.media.info?.playing ? app.media.info.title : '');
        links.focus?.(app.timer.deadline !== null ? t('Sisa waktu  ','Remaining  ')+duration(Math.ceil(app.timer.remaining(Date.now())/1000)) : '');
        const event = events(app,d,new Date(d.getFullYear(),d.getMonth(),d.getDate()+1))?.[0];
        links.calendar?.(event?.summary);
    };
    scope.on(app.island.dateMenu._eventSource,'changed',render);
    return render;
}

export function system(app,body) {
    const {t} = app.lang, m = app.monitor;
    const make = (kind,name,color) => {
        const value = label('','calio-metric');
        value.style = 'color:#'+color+';';
        const group = box(true,'calio-tight',box(false,'calio-row',picture(kind,32),
            box(true,'',label(name,'calio-sub'),value)),graph(() => [m[kind+'Line']],[color],100));
        group.x_expand = true;
        return {value,group};
    };
    const cpu = make('cpu','CPU','A7F3D0'), ram = make('ram','RAM','C4B5FD');
    body.add_child(box(false,'calio-hero',cpu.group,ram.group));
    const mem = label('','calio-sub'), swap = label('','calio-sub');
    body.add_child(box(false,'calio-row',mem,swap));
    const storage = label('','',true), available = label('','calio-sub');
    const bar = paint(0,10,(c,w,h) => {
        for (let i=0;i<32;i++) {
            const filled = i < Math.round((m.disk?.pct ?? 0)*.32);
            ink(c,m.disk?.pct > 90 ? 'FBBF24' : '93C5FD',filled ? 1 : .16);
            round(c,i*w/32,1,w/32-2,h-2,2); c.fill();
        }
    });
    const disk = box(true,'calio-tight',storage,bar,available);
    disk.x_expand = true;
    body.add_child(box(false,'calio-row',picture('disk',44),disk));
    const temp = label('','',true), gpu = label('','calio-sub'), uptime = label('','calio-sub');
    const thermo = picture('temp',32,() => m.temp);
    body.add_child(box(false,'calio-row',thermo,temp,gpu,uptime));
    return key => {
        if (!['system','disk','heat','init'].includes(key)) return;
        cpu.value.text = percent(m.cpu);
        ram.value.text = percent(m.ram?.pct);
        for (const [metric,flag,color] of [[cpu,'cpu','A7F3D0'],[ram,'ram','C4B5FD']]) {
            metric.value.style = 'color:#'+(app.flags[flag] ? 'FBBF24' : color)+';';
            metric.group.get_last_child().queue_repaint();
        }
        mem.text = 'RAM  '+bytes(m.ram?.used)+' / '+bytes(m.ram?.total);
        swap.text = 'Swap  '+bytes(m.swap?.used)+' / '+bytes(m.swap?.total);
        storage.text = t('Penyimpanan','Storage')+'   '+bytes(m.disk?.used)+' / '+bytes(m.disk?.total);
        available.text = bytes(m.disk?.free)+t(' tersedia',' available');
        bar.queue_repaint();
        thermo.visible = m.temp != null;
        thermo.queue_repaint();
        temp.text = 'CPU  '+(m.temp != null ? Math.round(m.temp)+' °C' : t('Tanpa sensor','No sensor'));
        temp.style = app.flags.hot ? 'color:#FCA5A5;' : '';
        gpu.visible = m.gpu != null;
        gpu.text = 'GPU  '+percent(m.gpu);
        uptime.text = m.uptime ? t('Aktif ','Up ')+Math.floor(m.uptime/3600)+'h '+Math.floor(m.uptime/60%60)+'m' : '';
    };
}

export function network(app,body) {
    const {t} = app.lang, m = app.monitor;
    const name = label('','calio-title',true), signal = label('','calio-sub');
    const offline = centered(box(true,'calio-row',centered(picture('cloud',78)),label(t('Tidak ada koneksi.','No connection.'))));
    const rates = box(false,'calio-hero');
    const values = {};
    for (const key of ['down','up']) {
        const arrow = picture(key,34);
        const speed = label('','calio-title');
        const b = box(false,'calio-tight',arrow,box(true,'calio-tight',label(key === 'down' ?
            t('Unduh','Download') : t('Unggah','Upload'),'calio-sub'),speed));
        b.x_expand = true;
        rates.add_child(b);
        values[key] = {arrow,speed};
    }
    const chart = graph(() => [m.downLine,m.upLine],['A7F3D0','93C5FD']);
    const session = label('','calio-sub');
    const online = box(true,'calio-row',box(false,'calio-row',name,signal),rates,chart,session);
    body.add_child(offline);
    body.add_child(online);
    return key => {
        if (key !== 'network' && key !== 'init') return;
        online.visible = !!m.net;
        offline.visible = !m.net;
        if (!m.net) return;
        name.text = (m.net.wired ? 'Ethernet · ' : '') + m.net.name;
        signal.text = m.net.iface + (m.net.strength != null ? '  '+percent(m.net.strength) : '');
        for (const [direction,{arrow,speed}] of Object.entries(values)) {
            const rate = m.rate?.[direction];
            speed.text = rate == null ? '—' : bytes(rate)+'/s';
            if (app.decor && rate) {
                arrow.translation_y = (direction === 'down' ? -1 : 1) * Math.min(8,Math.log10(1+rate));
                move(app,arrow,450,{translation_y:0});
            }
        }
        session.text = t('Sejak dipantau  ','Since monitoring began  ')+bytes(m.transferred)+(m.net.vpn ? '   VPN · '+m.net.vpn : '');
        chart.queue_repaint();
    };
}

export function battery(app,body,scope) {
    const {t} = app.lang, m = app.monitor;
    const status = label('','calio-title'), charge = label('','calio-metric');
    const pic = picture('battery',92,() => ({...m.battery,low:app.flags.low,saving:m.profile === 'power-saver'}));
    const info = box(true,'calio-tight',charge,status);
    info.x_expand = true;
    body.add_child(box(false,'calio-hero',pic,info,mascot(app,scope,48,'battery')));
    const time = label(), health = label('','calio-sub'), profile = label('','calio-sub');
    body.add_child(time);
    body.add_child(health);
    body.add_child(profile);
    return key => {
        if (key !== 'battery' && key !== 'init') return;
        const b = m.battery;
        pic.visible = charge.visible = health.visible = !!b;
        time.visible = !!b?.time && b.time > 0;
        profile.text = t('Profil daya  ','Power profile  ')+(m.profile ?? '—');
        if (!b) { status.text = t('Baterai tidak terdeteksi','No battery detected'); return; }
        pic.queue_repaint();
        if (app.decor && b.charging) { pic.opacity = 180; move(app,pic,750,{opacity:255}); }
        charge.text = percent(b.pct);
        status.text = b.charging ? t('Mengisi daya','Charging') : b.full ? t('Penuh','Full') :
            b.state === 2 ? t('Memakai baterai','On battery') : t('Siaga','Standby');
        time.text = (b.charging ? t('Penuh dalam ','Full in ') : t('Tersisa ','Remaining '))+
            Math.floor(b.time/3600)+'h '+Math.floor(b.time/60%60)+'m';
        health.text = t('Kesehatan  ','Health  ')+percent(b.health)+'      '+t('Daya  ','Power  ')+(b.watts ? b.watts.toFixed(1)+' W' : '—');
    };
}
