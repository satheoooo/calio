import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const pause = ms => new Promise(resolve => GLib.timeout_add(GLib.PRIORITY_DEFAULT,ms,() => {
    resolve(); return GLib.SOURCE_REMOVE;
}));
function check(ok, text) {
    if (!ok) throw new Error(text);
}
async function shot(name, height) {
    const file = Gio.File.new_for_path(GLib.getenv('CALIO_OUTPUT')+'/'+name+'.png');
    const stream = file.replace(null,false,Gio.FileCreateFlags.REPLACE_DESTINATION,null);
    try { await new Shell.Screenshot().screenshot_area(name === 'idle' || name === 'notch-music' ? 0 : 380,0,
        name === 'idle' || name === 'notch-music' ? 1280 : 520,height,stream); }
    finally { stream.close(null); }
}

// Hanya pada bus sesi uji, tanpa pemutaran audio.
function fixture(title = 'Uji MPRIS') {
    const iface = 'org.mpris.MediaPlayer2.Player';
    const name = 'org.mpris.MediaPlayer2.CalioTest';
    const path = '/org/mpris/MediaPlayer2';
    const props = {CanControl:'b',CanPause:'b',CanPlay:'b',CanSeek:'b',CanGoNext:'b',CanGoPrevious:'b',
        Position:'x',PlaybackStatus:'s',Metadata:'a{sv}'};
    const xml = '<node><interface name="'+iface+'">'+Object.entries(props).map(([key,type]) =>
        '<property name="'+key+'" type="'+type+'" access="read"/>').join('')+
        '<method name="PlayPause"/><method name="SetPosition"><arg direction="in" type="o"/><arg direction="in" type="x"/></method></interface></node>';
    const file = Gio.File.new_for_path(GLib.getenv('CALIO_OUTPUT')+'/idle.png');
    const state = {CanControl:true,CanPlay:true,CanPause:true,CanSeek:true,CanGoNext:false,CanGoPrevious:true,
        Position:9000000,PlaybackStatus:'Playing',Metadata:{
            'xesam:title':new GLib.Variant('s',title),
            ...(GLib.getenv('CALIO_TEST') === 'smoke' ? {'mpris:artUrl':new GLib.Variant('s',file.get_uri())} : {}),
            'xesam:artist':new GLib.Variant('as',['Calio']),
            'mpris:trackid':new GLib.Variant('o','/test/1'),
            'mpris:length':new GLib.Variant('x',180000000)},
        PlayPause() {
            this.PlaybackStatus = this.PlaybackStatus === 'Playing' ? 'Paused' : 'Playing';
            service.emit_property_changed('PlaybackStatus',new GLib.Variant('s',this.PlaybackStatus));
        },
        SetPosition(_id,pos) { this.Position = pos; }};
    const service = Gio.DBusExportedObject.wrapJSObject(xml,state);
    service.export(Gio.DBus.session,path);
    const owner = Gio.bus_own_name_on_connection(Gio.DBus.session,name,Gio.BusNameOwnerFlags.NONE,null,null);
    return () => { Gio.bus_unown_name(owner); service.unexport(); };
}

async function cycles(app) {
    for (let i=0;i<50;i++) {
        app.island.open(true,app.island.tabs[i%9]);
        app.island.togglePin();
        app.island.close(true);
        await pause(25);
    }
}

async function interactions(app) {
    check(GLib.getenv('CALIO_TEST') === 'smoke' && GLib.get_home_dir().startsWith('/tmp/calio.'),'Sesi tidak terisolasi');
    const seat = Clutter.get_default_backend().get_default_seat();
    const pointer = seat.create_virtual_device(Clutter.InputDeviceType.POINTER_DEVICE);
    const keyboard = seat.create_virtual_device(Clutter.InputDeviceType.KEYBOARD_DEVICE);
    const now = () => GLib.get_monotonic_time();
    const aim = (x,y) => pointer.notify_absolute_motion(now(),x,y);
    const click = async () => {
        pointer.notify_button(now(),1,Clutter.ButtonState.PRESSED);
        await pause(60);
        pointer.notify_button(now(),1,Clutter.ButtonState.RELEASED);
        await pause(100);
    };
    const press = async key => {
        keyboard.notify_keyval(now(),key,Clutter.KeyState.PRESSED);
        keyboard.notify_keyval(now(),key,Clutter.KeyState.RELEASED);
        await pause(100);
    };
    const island = app.island;
    aim(600,200);
    await pause(170);
    aim(640,12);
    await pause(670);
    check(island.opened,'Hover buka');
    aim(640,120);
    await pause(400);
    check(island.opened,'Melewati header');
    aim(640,600);
    await pause(650);
    check(!island.opened,'Hover tutup');
    aim(640,12);
    await pause(65);
    await click();
    check(island.pinned,'Klik kepala');
    await pause(420);
    aim(640,80);
    await pause(80);
    pointer.notify_discrete_scroll(now(),Clutter.ScrollDirection.DOWN,Clutter.ScrollSource.WHEEL);
    await pause(280);
    check(island.tab === 'music','Gulir '+island.tab);
    island.buttons[1].grab_key_focus();
    await press(Clutter.KEY_Right);
    check(island.tab === 'system','Panah kanan');
    await press(Clutter.KEY_Escape);
    check(!island.opened,'Escape');
    await pause(300);
    island.open(true,'home');
    await pause(400);
    aim(800,600);
    await pause(80);
    await click();
    check(!island.opened,'Klik luar');
    await pause(320);
    console.log('CALIO INPUT PASS');
}

async function smoke(app,enable) {
    const clock = Main.panel.statusArea.dateMenu._clockDisplay;
    const dateContainer = Main.panel.statusArea.dateMenu.container;
    const initial = {clock:clock.visible,style:Main.panel.style,dateParent:dateContainer.get_parent(),
        dateIndex:dateContainer.get_parent().get_children().indexOf(dateContainer)};
    const monitor = Main.layoutManager.primaryMonitor;
    try {
        Main.layoutManager.primaryMonitor = null;
        enable.call(app);
        check(!app.island && clock.visible === initial.clock,'Menunggu monitor sebelum mount');
    } finally {
        Main.layoutManager.primaryMonitor = monitor;
    }
    Main.layoutManager.emit('monitors-changed');
    await pause(350);
    check(app.island && !app.scope.dead,'Mount setelah monitor siap');
    console.log('CALIO MONITOR PASS');
    const open = tab => {
        console.log('CALIO TAB',tab);
        app.island.open(true,tab);
        check(app.island.tab === tab && app.island.body.get_n_children() > 0,tab);
    };
    check(!clock.visible,'Jam ganda');
    check(dateContainer.get_parent() === Main.panel._rightBox &&
        app.island.trigger.get_parent() === Main.panel._centerBox,'Posisi notch dan jam');
    await pause(3600);
    check(!app.island.toast.visible,'Toast menutupi jam');
    await shot('idle',66);
    check(app.island.trigger.width < 340 && app.island.trigger.height <= 32,'Notch ringkas');
    await interactions(app);
    for (const key of app.island.tabs) {
        open(key);
        await pause(key === 'system' || key === 'network' ? 2450 : 550);
        const {width,height} = app.island.popup;
        console.log('CALIO SIZE',key,width,height);
        check(width <= 520 && height <= 790,'Batas layar');
        if (key !== 'network') await shot(key, Math.round(height)+18);
    }
    open('calendar');
    app.island.body.get_last_child().emit('clicked',1);
    await pause(350);
    check(app.island.dateMenu.menu.isOpen,'Akses kalender asli');
    app.island.dateMenu.menu.close();
    await pause(350);
    open('notifications');
    const dnd = app.island.body.get_first_child().get_last_child();
    const conf = new Gio.Settings({schema_id:'org.gnome.desktop.notifications'});
    const banners = conf.get_boolean('show-banners');
    dnd.emit('clicked',1);
    check(conf.get_boolean('show-banners') !== banners,'Jangan Ganggu');
    dnd.emit('clicked',1);
    Main.notify('Calio QA','Sesi uji');
    await pause(300);
    const rows = app.island.body.get_last_child();
    const row = rows.get_children().find(r => r.get_child_at_index(1)?.get_first_child()?.text === 'Calio QA');
    check(row,'Notifikasi baru');
    row.get_last_child().emit('clicked',1);
    await pause(250);
    check(!Main.messageTray.getSources().flatMap(s => s.notifications).some(n => n.title === 'Calio QA'),'Tutup notifikasi');
    console.log('CALIO NOTIFICATIONS PASS');
    app.island.close(true);
    const title = 'Uji MPRIS — '+ 'judul panjang '.repeat(15);
    const stop = fixture(title);
    await pause(800);
    check(app.island.trackTitle.text === title && !app.island.opened,'Judul diperbarui saat notch tertutup');
    check(app.island.trackTitle.width < 110 && app.island.equalizer.width >= 64 &&
        app.island.equalizer.width <= 80 && app.island.trigger.width < 340,'Judul dibatasi dan indikator memanjang');
    check(app.island.sources.has('notch-bars'),'Indikator bergerak saat bermain');
    await shot('notch-music',66);
    open('music');
    await pause(800);
    check(app.media.info?.title === title && app.media.position >= 9000000,'MPRIS posisi');
    check(app.media.art instanceof Gio.BytesIcon,'Dekode sampul lokal');
    app.media.call('PlayPause');
    await pause(300);
    check(!app.media.info.playing,'MPRIS jeda');
    check(!app.island.sources.has('notch-bars'),'Indikator berhenti saat jeda');
    app.media.call('SetPosition',new GLib.Variant('(ox)',['/test/1',23000000]));
    await pause(300);
    check(app.media.position === 23000000,'MPRIS seek');
    stop();
    await pause(300);
    check(!app.media.info,'MPRIS keluar');
    check(app.island.trackTitle.text === '' && app.island.trigger.accessible_name === 'Calio','Judul dibersihkan saat pemutar ditutup');
    console.log('CALIO NOTCH MEDIA PASS');
    app.island.close(true);
    await cycles(app);
    app.island.open(true,'focus');
    app.timer.total = app.timer.left = 550;
    app.timer.toggle(Date.now());
    app.tick();
    app.island.select('notifications');
    await pause(800);
    check(app.timer.mode === 'short' && app.celebrate,'Penyelesaian timer lintas tab');
    app.island.close(true);
    await pause(250);
    check(app.island.toast.visible,'Antrean peringatan');
    app.settings.set_boolean('reduce-motion',true);
    app.settings.set_int('width',320);
    app.settings.set_string('language','en');
    app.settings.set_boolean('low',true);
    await pause(350);
    open('home');
    check(!app.motion && app.lang.en && app.island.overflow && !Main.panel.get_effect('calio-blur'),'Preferensi');
    app.island.close(true);
    for (const k of ['width','language','low','reduce-motion']) app.settings.reset(k);
    await pause(350);
    for (let i=0;i<3;i++) {
        const old = app.scope;
        app.disable();
        console.log('CALIO RESTORE',JSON.stringify([old.dead,old.sources.size,clock.visible,initial.clock,Main.panel.style,initial.style,!!Main.panel.get_effect('calio-blur')]));
        check(old.dead && !old.sources.size && clock.visible === initial.clock &&
            Main.panel.style === initial.style && !Main.panel.get_effect('calio-blur') &&
            dateContainer.get_parent() === initial.dateParent &&
            initial.dateParent.get_children().indexOf(dateContainer) === initial.dateIndex,'Panel tidak pulih');
        enable.call(app);
        await pause(150);
    }
    app.openPreferences();
    await pause(3000);
    const windows = global.get_window_actors().map(a => a.meta_window.get_title());
    check(windows.some(w => w?.includes('Calio')),'Jendela preferensi');
}

function sample() {
    const read = name => new TextDecoder().decode(GLib.file_get_contents('/proc/self/'+name)[1]);
    const stat = read('stat').split(') ')[1].split(' ');
    const rss = Number(read('status').match(/VmRSS:\s+(\d+)/)[1]);
    return {ticks:Number(stat[11])+Number(stat[12]),rss,now:GLib.get_monotonic_time()/1e6};
}
async function benchmark(app,enable) {
    const stages = {};
    const hz = Number(GLib.getenv('CALIO_HZ'));
    async function measure(name) {
        await pause(1400);
        let prev = sample();
        stages[name] = [];
        for (let i=0;i<6;i++) {
            await pause(1000);
            const now = sample();
            stages[name].push({rss:now.rss,cpu:(now.ticks-prev.ticks)*100/hz/(now.now-prev.now)});
            prev = now;
        }
        console.log('CALIO SAMPLE',name,JSON.stringify(stages[name]));
    }
    await measure('baseline');
    enable.call(app);
    await measure('idle');
    app.island.open(true,'system');
    await measure('system-blur');
    app.settings.set_boolean('panel-blur',false);
    app.settings.set_boolean('island-blur',false);
    await measure('system-clear');
    const stop = fixture();
    app.island.select('music');
    await pause(500);
    check(app.media.info?.playing,'Fixture media');
    await measure('mpris-fixture');
    stop();
    app.island.close(true);
    app.settings.reset('panel-blur');
    app.settings.reset('island-blur');
    await pause(500);
    await cycles(app);
    await measure('after-50');
    app.disable();
    await measure('disabled');
}
export function attach(Calio) {
    const enable = Calio.prototype.enable;
    Calio.prototype.enable = function () {
        const test = GLib.getenv('CALIO_TEST') === 'benchmark' ? benchmark : smoke;
        pause(2300).then(() => Main.overview.hide()).then(() => pause(1000))
            .then(() => test(this,enable)).then(() => console.log('CALIO PASS'))
            .catch(e => console.error('CALIO FAIL',e)).finally(() => { if (this.scope) this.disable(); global.context.terminate(); });
    };
}
