import St from 'gi://St';
import Gio from 'gi://Gio';
import Pango from 'gi://Pango';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {monthGrid, duration} from '../core/model.js';
import {Scope} from '../core/scope.js';
import {box, button, centered, icon, label, move, stack, center} from '../components/ui.js';
import {mascot, picture} from '../components/drawing.js';
import {events} from './status.js';

export function calendar(app,body,scope) {
    const {t,locale} = app.lang;
    const menu = app.island.dateMenu;
    const first = menu._calendar?._weekStart ?? 1;
    let date = new Date();
    const title = label('','calio-title',true);
    const turn = amount => {
        date = new Date(date.getFullYear(),date.getMonth()+amount,1);
        grid.translation_x = amount*8;
        move(app,grid,180,{translation_x:0});
        show();
    };
    const header = box(false,'calio-row',title,button(t('Sebelumnya','Previous'),() => turn(-1),label('‹')),
        button(t('Hari ini','Today'),() => { date = new Date(); show(); }),button(t('Berikutnya','Next'),() => turn(1),label('›')));
    const grid = box(true,'calio-tight');
    const selected = label('','calio-heading'), note = label('','calio-sub',true);
    note.clutter_text.line_wrap = true;
    note.clutter_text.line_wrap_mode = Pango.WrapMode.WORD_CHAR;
    note.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
    const calm = mascot(app,scope,36,'calendar');
    body.add_child(header);
    body.add_child(grid);
    body.add_child(box(false,'calio-row',calm,box(true,'calio-tight',selected,note)));
    body.add_child(button(t('Buka kalender GNOME','Open GNOME calendar'),() => {
        app.island.close(true);
        Main.panel.toggleCalendar();
    }));
    let today;
    function show() {
        today = new Date().toDateString();
        const y = date.getFullYear(), m = date.getMonth();
        title.text = date.toLocaleDateString(locale,{year:'numeric',month:'long'});
        const begin = new Date(y,m,date.getDate()), end = new Date(y,m,date.getDate()+1);
        const isToday = begin.toDateString() === today;
        selected.text = begin.toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long'});
        const list = events(app,isToday ? new Date() : begin,end);
        calm.visible = !!list && !list.length && app.bool('mascot');
        note.text = !list ? t('Agenda tidak tersedia.','Agenda unavailable.') :
            list.length ? list.slice(0,3).map(e => (e.date <= begin && e.end >= end ? t('Seharian','All day') :
                e.date.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'}))+'  '+(e.summary ?? '').slice(0,120)).join('\n') :
                isToday ? t('Hari ini cukup santai.','A quiet day today.') : t('Tidak ada agenda.','No events.');
        grid.destroy_all_children();
        const week = () => {
            const row = box(false,'');
            row.layout_manager.homogeneous = true;
            grid.add_child(row);
            return row;
        };
        let row = week();
        const cell = a => row.add_child(new St.Bin({child:a,x_expand:true}));
        for (let i=0;i<7;i++)
            cell(centered(label(new Date(2023,0,1+(i+first)%7).toLocaleDateString(locale,{weekday:'short'}),'calio-sub')));
        monthGrid(y,m,first).forEach((day,i) => {
            if (i%7 === 0) row = week();
            if (!day) { cell(new St.Widget({style_class:'calio-day'})); return; }
            const d = new Date(y,m,day);
            const b = button(d.toLocaleDateString(locale),() => { date = d; show(); },label(String(day)),'calio-day');
            const dots = events(app,d,new Date(y,m,day+1))?.length;
            b.style = (d.toDateString() === today ? 'background-color:'+app.accent+';color:#111218;' :
                day === date.getDate() ? 'background-color:rgba(255,255,255,0.18);' : '') +
                (dots ? 'border-bottom:3px solid #FDBA9A;' : '');
            cell(centered(b));
        });
    }
    scope.on(menu._eventSource,'changed',show);
    return key => { if (key === 'init' || today !== new Date().toDateString()) show(); };
}

export function focus(app,body,scope) {
    const {t} = app.lang, timer = app.timer;
    const title = label('','calio-title');
    const text = label('','calio-timer');
    const ring = picture('ring',170,() => timer.remaining(Date.now())/timer.total);
    const start = button('',() => { timer.toggle(Date.now()); app.tick(); });
    const change = (mode) => {
        timer.mode = mode;
        timer.reset();
        app.tick();
    };
    const modes = {focus:t('Fokus','Focus'), short:t('Singkat','Short'),long:t('Panjang','Long')};
    const choices = Object.entries(modes).map(([mode,name]) => button(name,() => {
        if (mode !== timer.mode) change(mode);
    }));
    body.add_child(centered(box(false,'calio-tight',...choices)));
    body.add_child(centered(stack(ring,centered(box(true,'calio-tight',centered(mascot(app,scope,34,'timer')),centered(text),centered(title))))));
    const adjust = by => {
        timer.total = timer.left = Math.min(180,Math.max(1, Math.round(timer.total/60000)+by))*60000;
        app.tick();
    };
    const minus = button(t('Kurangi semenit','Subtract a minute'),() => adjust(-1),label('−'));
    const plus = button(t('Tambah semenit','Add a minute'),() => adjust(1),label('+'));
    body.add_child(centered(box(false,'calio-row',minus,start,plus)));
    body.add_child(centered(box(false,'calio-row',button(t('Atur ulang','Reset'),() => change(timer.mode)),
        button(t('Lewati','Skip'),() => { timer.next(); app.tick(); }))));
    return key => {
        if (!['init','clock'].includes(key)) return;
        const left = timer.remaining(Date.now());
        text.text = duration(Math.ceil(left/1000));
        title.text = app.celebrate ? t('Selesai!','Done!') : modes[timer.mode];
        choices.forEach((choice,i) => { choice.checked = Object.keys(modes)[i] === timer.mode; });
        const running = timer.deadline !== null;
        start.child.text = running ? t('Jeda','Pause') : timer.left === timer.total ? t('Mulai','Start') : t('Lanjut','Resume');
        start.accessible_name = start.child.text;
        minus.visible = plus.visible = !running && timer.left === timer.total;
        ring.queue_repaint();
    };
}

export function notifications(app,body,scope) {
    const {t,locale} = app.lang;
    const tray = Main.messageTray;
    if (!tray?.getSources || Main.sessionMode.isLocked) {
        body.add_child(label(t('Notifikasi tidak tersedia','Notifications unavailable')));
        return;
    }
    const conf = new Gio.Settings({schema_id:'org.gnome.desktop.notifications'});
    const count = label('','calio-title',true);
    const bell = icon(app,'notifications',18);
    bell.set_pivot_point(.5,0);
    const dnd = button('',() => conf.set_boolean('show-banners',!conf.get_boolean('show-banners')));
    body.add_child(box(false,'calio-row',bell,count,dnd));
    const rows = box(true,'calio-row');
    body.add_child(rows);
    let watches = new Scope();
    scope.cleanup.push(() => watches.destroy());
    const later = () => scope.after('refresh',40,show);
    const ring = () => {
        if (app.decor) {
            bell.rotation_angle_z = -18;
            move(app,bell,240,{rotation_angle_z:0});
        }
        later();
    };
    function show() {
        watches.destroy();
        watches = new Scope();
        rows.destroy_all_children();
        if (Main.sessionMode.isLocked) return;
        const sources = tray.getSources();
        const items = sources.flatMap(s => s.notifications ?? []).sort((a,b) =>
            (b.datetime?.to_unix() ?? 0)-(a.datetime?.to_unix() ?? 0));
        for (const s of sources) {
            watches.on(s,'notification-added',ring);
            watches.on(s,'notification-removed',later);
        }
        count.text = t('Notifikasi','Notifications')+'  '+items.length;
        dnd.child.text = t('Jangan ganggu','Do not disturb')+' · '+(conf.get_boolean('show-banners') ? t('Mati','Off') : t('Aktif','On'));
        dnd.accessible_name = dnd.child.text;
        if (!items.length) {
            rows.add_child(centered(picture('bell',72)));
            rows.add_child(centered(label(t('Semua sudah beres.','All caught up.'))));
            return;
        }
        for (const n of items) {
            const symbol = n.gicon ?? n.source?.gicon;
            const image = symbol ? new St.Icon({gicon:symbol,icon_size:24,y_align:center}) : icon(app,'notifications',22);
            const time = n.datetime ? new Date(n.datetime.to_unix()*1000).toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'}) : '';
            const message = label((n.body ?? '').replace(/\s+/g,' ').slice(0,180),'calio-sub');
            message.visible = !!message.text;
            message.clutter_text.line_wrap = true;
            message.clutter_text.line_wrap_mode = Pango.WrapMode.WORD_CHAR;
            message.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
            const detail = box(true,'calio-tight',label((n.title ?? '').slice(0,120),'calio-heading'),message);
            detail.x_expand = true;
            rows.add_child(box(false,'calio-row',image,detail,label(time,'calio-sub'),
                button(t('Tutup','Dismiss'),() => n.destroy(),label('×'))));
        }
        rows.add_child(button(t('Hapus semua','Clear all'),() => {
            for (const s of tray.getSources()) for (const n of [...s.notifications]) if (!n.resident) n.destroy();
        }));
    }
    scope.on(tray,'source-added',ring);
    // Source dibuang GNOME segera setelah sinyal ini.
    scope.on(tray,'source-removed',() => { watches.destroy(); later(); });
    scope.on(conf,'changed::show-banners',later);
    show();
}

export function settings(app,body) {
    const {t} = app.lang;
    const head = icon(app,'settings',42);
    body.add_child(box(false,'calio-hero',head,box(true,'calio-tight',label('Calio','calio-title'),
        label(app.metadata['version-name']+' · Your Little Desktop Companion.','calio-sub'))));
    for (const key of ['low','reduce-motion','alerts']) {
        const spec = app.settings.settings_schema.get_key(key);
        const title = t(spec.get_summary(),spec.get_description());
        const state = label(app.bool(key) ? t('Aktif','On') : t('Mati','Off'),'calio-sub');
        if (app.bool(key)) state.style = 'color:'+app.accent+';';
        const row = box(false,'calio-row',label(title,'',true),state);
        row.x_expand = true;
        body.add_child(button(title+', '+state.text,() => app.settings.set_boolean(key,!app.bool(key)),row));
    }
    body.add_child(button(t('Semua pengaturan','All settings'),() => {
        app.island.close(true);
        app.openPreferences();
    }));
}
