import Cairo from 'cairo';
import Clutter from 'gi://Clutter';
import GdkPixbuf from 'gi://GdkPixbuf';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Shell from 'gi://Shell';
import St from 'gi://St';
import Soup from 'gi://Soup?version=3.0';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const pause = ms => new Promise(resolve => GLib.timeout_add(GLib.PRIORITY_DEFAULT,ms,() => {
    resolve(); return GLib.SOURCE_REMOVE;
}));
function check(ok, text) {
    if (!ok) throw new Error(text);
}
function findActor(actor,test) {
    if (test(actor)) return actor;
    for (const child of actor.get_children()) {
        const match = findActor(child,test);
        if (match) return match;
    }
    return null;
}
// BACKGROUND blur samples in stage coordinates. Crop only after painting the panel and its margins.
async function pixels(x,y,w,h) {
    const out = Gio.MemoryOutputStream.new_resizable();
    try { await new Shell.Screenshot().screenshot_area(0,0,1280,Math.min(800,y+h+64),out); }
    finally { out.close(null); }
    const stream = Gio.MemoryInputStream.new_from_bytes(out.steal_as_bytes());
    return GdkPixbuf.Pixbuf.new_from_stream(stream,null).new_subpixbuf(x,y,w,h);
}
async function shot(name, height) {
    const width = ['idle','notch-music'].includes(name) ? 1280 : name.startsWith('karaoke') ? 1024 :
        name.startsWith('small-') ? 520 : 900;
    const pic = await pixels((1280-width)/2,0,width,height);
    pic.savev(GLib.getenv('CALIO_OUTPUT')+'/'+name+'.png','png',[],[]);
}

// Compare an empty pixel just inside the repainted rectangle with its neighbour outside.
function checkGlass(name,actor) {
    const [x,y] = actor.get_transformed_position().map(Math.round);
    const pic = GdkPixbuf.Pixbuf.new_from_file(GLib.getenv('CALIO_OUTPUT')+'/'+name+'.png');
    const data = pic.get_pixels();
    const pixel = dx => (y+2)*pic.rowstride+(x+dx-(1280-pic.width)/2)*pic.n_channels;
    for (let channel=0;channel<3;channel++)
        check(Math.abs(data[pixel(2)+channel]-data[pixel(-8)+channel]) <= 3,'Warna latar '+name);
}

function cover(warm,wide = false) {
    const file = Gio.File.new_for_path(GLib.getenv('CALIO_OUTPUT')+(wide ? '/coast.png' : warm ? '/sunset.png' : '/sea.png'));
    const surface = new Cairo.ImageSurface(Cairo.Format.ARGB32,wide ? 432 : 144,144);
    const pen = new Cairo.Context(surface);
    pen.setSourceRGB(...(warm ? [.84,.28,.16] : [.07,.54,.55]));
    pen.paint();
    pen.setSourceRGB(1,.86,.62);
    pen.arc(wide ? 310 : 94,52,26,0,2*Math.PI);
    pen.fill();
    if (wide) pen.scale(3,1);
    for (let i=0;i<3;i++) {
        pen.setSourceRGBA(.02,.06,.22,.33);
        pen.moveTo(0,80+i*17);
        pen.curveTo(56,34+i*34,96,112+i*8,144,68+i*19);
        pen.lineTo(144,144);
        pen.lineTo(0,144);
        pen.fill();
    }
    pen.$dispose();
    surface.writeToPNG(file.get_path());
    return file;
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
    const state = {CanControl:true,CanPlay:true,CanPause:true,CanSeek:true,CanGoNext:false,CanGoPrevious:true,
        Position:9000000,PlaybackStatus:'Playing',Metadata:{
            'xesam:title':new GLib.Variant('s',title),
            ...(GLib.getenv('CALIO_TEST') === 'smoke' ? {'mpris:artUrl':new GLib.Variant('s',cover(true).get_uri())} : {}),
            'xesam:artist':new GLib.Variant('as',['Calio']),
            'xesam:album':new GLib.Variant('s','Pasang Surut'),
            'xesam:contentCreated':new GLib.Variant('s','2026-12-01'),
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
    const stop = () => { Gio.bus_unown_name(owner); service.unexport(); };
    stop.change = (name,file,canSeek = true) => {
        if (state.CanSeek !== canSeek) {
            state.CanSeek = canSeek;
            service.emit_property_changed('CanSeek',new GLib.Variant('b',canSeek));
        }
        state.Metadata['xesam:title'] = new GLib.Variant('s',name);
        state.Metadata['mpris:artUrl'] = new GLib.Variant('s',file?.get_uri() ?? '');
        service.emit_property_changed('Metadata',new GLib.Variant('a{sv}',state.Metadata));
    };
    return stop;
}

async function cycles(app) {
    for (let i=0;i<50;i++) {
        app.island.open(true,app.island.tabs[i%app.island.tabs.length]);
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
    island.select('calendar');
    await pause(450);
    const day = findActor(island.body,a => a.has_style_class_name?.('calio-day') && a.child?.text === '16');
    const [x,y] = day.get_transformed_position().map(Math.round);
    const wall = new St.Widget({width:1280,height:800,style:'background-color:#0066bc;'});
    island.popup.get_parent().insert_child_below(wall,island.popup);
    try {
        await pause(150);
        for (let i=0;i<3;i++) {
            aim(x+14,y+14);
            await pause(170);
            check(day.hover,'Sorot tanggal');
            aim(x+40,y+14);
            await pause(170);
        }
        check(!day.hover,'Lepas sorotan tanggal');
        await shot('calendar-hover',Math.round(island.popup.height)+18);
        checkGlass('calendar-hover',day);
        aim(x+14,y+14);
        await pause(100);
        await click();
        check(findActor(island.body,a => a.text?.includes?.('16') && a.has_style_class_name?.('calio-heading')),
            'Agenda mengikuti tanggal yang diklik');
        aim(640,760);
        await pause(170);
        await shot('calendar-click',Math.round(island.popup.height)+18);
        checkGlass('calendar-click',findActor(island.body,a => a.has_style_class_name?.('calio-day') && a.child?.text === '16'));
        island.select('system');
        await pause(2550);
        const charts = findActor(island.body,a => a.has_style_class_name?.('calio-charts'));
        const cores = findActor(island.body,a => a.has_style_class_name?.('calio-cores'));
        check(cores?.get_first_child().width >= 80 && app.monitor.cores.some(c => Number.isFinite(c.usage)),
            'Lebar dan sampel CPU logis');
        await shot('system',Math.round(island.popup.height)+18);
        for (const group of charts.get_children()) {
            const chart = group.get_last_child();
            check(chart.width >= 180,'Lebar grafik Sistem');
            checkGlass('system',chart);
        }
        const readings = app.monitor.cores;
        try {
            app.monitor.cores = Array.from({length:32},(_,id) => ({id,usage:id}));
            island.update('system');
            check(findActor(island.body,a => a.text === 'CPU 31') && !findActor(island.body,a => a.text === 'CPU 19'),
                'Membatasi daftar ke 12 CPU logis tersibuk');
        } finally {
            app.monitor.cores = readings;
        }
        island.select('focus');
        await pause(400);
        const start = findActor(island.body,a => a.accessible_name === 'Mulai');
        start.emit('clicked',1);
        await pause(1200);
        const deadline = app.timer.deadline;
        findActor(island.body,a => a instanceof St.Button && a.accessible_name === 'Fokus').emit('clicked',1);
        check(deadline && deadline === app.timer.deadline,'Mode aktif tidak mereset timer');
        await shot('focus-running',Math.round(island.popup.height)+18);
        checkGlass('focus-running',findActor(island.body,a => a.has_style_class_name?.('calio-focus-ring')));
        app.timer.reset();
        app.tick();
        console.log('CALIO BACKDROP PASS');
    } finally {
        wall.destroy();
    }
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

async function movingWindow(app) {
    const child = Gio.Subprocess.new(['gjs','-c',`
        imports.gi.versions.Gtk = '4.0';
        const {Gtk,GLib} = imports.gi;
        Gtk.init();
        const area = new Gtk.DrawingArea({width_request:360,height_request:120});
        const window = new Gtk.Window({title:'Calio Motion QA',decorated:false,child:area});
        let frame = 0;
        area.set_draw_func((_a,c) => {
            c.setSourceRGB(1,1,1); c.paint();
            c.setSourceRGB(0,0,1); c.rectangle(frame++%150,80,20,30); c.fill();
        });
        const click = new Gtk.GestureClick();
        click.connect('pressed',() => window.title='Click through');
        area.add_controller(click);
        window.present();
        GLib.timeout_add(0,40,() => { area.queue_draw(); return true; });
        new GLib.MainLoop(null,false).run();
    `],Gio.SubprocessFlags.NONE);
    try {
        await pause(1300);
        const actor = global.get_window_actors().find(a => a.meta_window.get_title()==='Calio Motion QA');
        check(actor,'Jendela bergerak');
        const pointer = Clutter.get_default_backend().get_default_seat().create_virtual_device(Clutter.InputDeviceType.POINTER_DEVICE);
        pointer.notify_absolute_motion(GLib.get_monotonic_time(),640,650);
        await pause(450);
        Main.overview.hide();
        await pause(600);
        actor.meta_window.move_frame(true,380,80);
        let damage = 0, refreshed = 0;
        const surface = app.island.surface;
        const redraw = surface.queue_redraw.bind(surface);
        surface.queue_redraw = () => { refreshed++; redraw(); };
        let before = 0;
        actor.connect('damaged',() => { before = refreshed; });
        actor.connect_after('damaged',() => {
            if (refreshed > before) damage++;
        });
        const island = app.island;
        island.open(true,'home');
        await pause(720);
        pointer.notify_absolute_motion(GLib.get_monotonic_time(),445,111);
        await pause(120);
        check(Math.abs(global.get_pointer()[0]-445)<2,'Penunjuk di atas panel '+global.get_pointer());
        damage = refreshed = 0;
        const click = async () => {
            pointer.notify_button(GLib.get_monotonic_time(),1,Clutter.ButtonState.PRESSED);
            await pause(60);
            pointer.notify_button(GLib.get_monotonic_time(),1,Clutter.ButtonState.RELEASED);
            await pause(350);
        };
        await click();
        delete surface.queue_redraw;
        console.log('CALIO MOTION',island.opened,Main.overview.visible,damage,refreshed,actor.meta_window.get_title(),actor.x,actor.y);
        await shot('motion',Math.round(island.popup.height)+15);
        check(damage >= 3 && refreshed >= damage,'Latar mengikuti jendela bergerak');
        check(island.opened && actor.meta_window.get_title()==='Calio Motion QA','Klik tembus panel');
        island.close(true);
        await pause(250);
        await click();
        check(actor.meta_window.get_title()==='Click through','Klik mencapai jendela setelah panel ditutup');
        console.log('CALIO MOTION PASS');
    } finally { child.force_exit(); }
    await pause(350);
}

async function backdropChecks(app) {
    const wall = new St.Widget({width:1280,height:800,style:'background-color:white;'});
    app.island.popup.get_parent().insert_child_below(wall,app.island.popup);
    const stripes = new St.Widget({width:1280,height:800});
    wall.add_child(stripes);
    for (let x=420;x<860;x+=12)
        stripes.add_child(new St.Widget({x,width:6,height:800,style:'background-color:black;'}));
    // Sample the gap between header and body. No desktop or network information is saved.
    async function measure(name,blur,opaque = false) {
        await pause(470);
        const pic = await pixels(550,60,180,4);
        const data = pic.get_pixels();
        const band = Array.from({length:180},(_,i) => data[i*pic.n_channels]);
        const contrast = Math.max(...band)-Math.min(...band);
        const effect = app.island.surface.get_effect('calio-blur');
        console.log('CALIO BLUR',name,contrast,Math.min(...band),!!effect?.enabled);
        check(blur ? effect?.enabled && contrast <= 5 && Math.min(...band)>30 :
            !effect?.enabled && (opaque ? Math.max(...band)<25 : contrast>25),'Kabur latar '+name);
        return contrast;
    }
    try {
        app.island.open(true,'home');
        await measure('awal',true);
        app.settings.set_boolean('island-blur',false);
        await measure('mati',false);
        app.settings.reset('island-blur');
        await measure('pulih',true);
        app.settings.set_boolean('low',true);
        app.settings.set_string('material','Performance');
        app.settings.set_int('blur',0);
        await pause(300);
        app.settings.reset('low');
        app.settings.reset('material');
        app.settings.reset('blur');
        app.settings.set_int('width',850);
        await measure('setel ulang',true);
        app.settings.reset('width');
        await measure('lebar awal',true);
        const prefs = app.getSettings();
        prefs.set_boolean('low',true);
        const normal = await measure('hemat',false);
        await pause(2000);
        prefs.set_string('material','Crystal');
        const crystal = await measure('Crystal hemat',false);
        prefs.set_string('material','Dark Glass');
        const dark = await measure('Dark Glass hemat',false);
        check(crystal > normal && normal > dark,'Pilihan bahan saat mode hemat');
        prefs.set_string('material','Solid');
        await measure('Solid hemat',false,true);
        prefs.set_string('material','Performance');
        await measure('Performance',false,true);
        prefs.reset('material');
        check(await measure('Glass hemat',false) === normal,'Glass pulih setelah Performance');
        prefs.reset('low');
        await measure('hemat nonaktif',true);
        prefs.set_boolean('desktop-blur',true);
        prefs.set_int('blur',0);
        await measure('radius nol',false);
        prefs.reset('desktop-blur');
        prefs.reset('blur');
        await measure('radius pulih',true);
        app.island.close(true);
        app.island.surface.remove_effect_by_name('calio-blur');
        app.island.open(true,'music');
        await measure('buka ulang',true);
        stripes.hide();
        await pause(180);
        const island = app.island;
        const pointer = Clutter.get_default_backend().get_default_seat().create_virtual_device(Clutter.InputDeviceType.POINTER_DEVICE);
        const aim = (x,y) => pointer.notify_absolute_motion(GLib.get_monotonic_time(),x,y);
        const [edge] = island.surface.get_transformed_position();
        for (const x of [edge,edge+island.surface.width-1]) {
            const band = await pixels(Math.round(x)-3,2,7,1);
            const row = band.get_pixels();
            check(Math.abs(row[3*band.n_channels]-row[(x === edge ? 6 : 0)*band.n_channels]) <= 4,
                'Garis pemisah di bahu '+x);
        }
        for (const tab of island.tabs) {
            island.select(tab);
            await pause(45);
        }
        for (const [i,button] of island.buttons.entries()) {
            const [x,y] = button.get_transformed_position();
            aim(x+15,y+15);
            button.emit('clicked',1);
            await pause(460);
            check(island.tab === island.tabs[i] && button.hover,'Tab aktif '+island.tabs[i]);
            aim(640,720);
            await pause(160);
            const [left] = island.surface.get_transformed_position();
            const sample = () => pixels(Math.round(left)+10,12,Math.round(island.surface.width)-20,Math.round(island.surface.height)-35);
            const pic = await sample();
            const data = pic.get_pixels();
            island.surface.queue_redraw();
            await pause(70);
            const fresh = (await sample()).get_pixels();
            let dark = 0;
            for (let y=0;y<pic.height;y++)
                for (let x=0;x<pic.width;x++) {
                    const p = y*pic.rowstride+x*pic.n_channels;
                    if (Math.max(data[p],data[p+1],data[p+2])<87 && fresh[p]-data[p]>6) dark++;
                }
            console.log('CALIO DAMAGE',island.tabs[i],dark);
            check(dark < 128,'Bekas gelap di tab '+island.tab);
        }
        console.log('CALIO TABS PASS');
    } finally {
        wall.destroy();
        app.island.close(true);
    }
}

async function clipboardChecks(app) {
    check(GLib.getenv('CALIO_TEST') === 'smoke' && GLib.get_home_dir().startsWith('/tmp/calio.'),'Sesi tidak terisolasi');
    const cb = St.Clipboard.get_default(), type = St.ClipboardType.CLIPBOARD;
    const history = app.clipboard;
    const actor = test => findActor(app.island.body,test);
    const hit = name => {
        const b = actor(a => a instanceof St.Button && a.mapped && a.accessible_name?.startsWith(name));
        check(b?.reactive,'Tombol '+name);
        b.emit('clicked',1);
    };
    const set = async (data,mime) => {
        if (mime) cb.set_content(type,mime,new GLib.Bytes(data));
        else cb.set_text(type,data);
        await pause(220);
    };
    history.clear();
    await set('a'.repeat(65537));
    await set(new TextEncoder().encode('cut\nfile:///tmp/uji.txt'),'x-special/gnome-copied-files');
    await set(new TextEncoder().encode('invalid'),'image/png');
    check(!history.items.length,'Menolak salinan besar, potong berkas dan PNG palsu');
    await set('Latihan hari Kamis pukul 16.00. Bawa gitar dan metronom.');
    check(history.items[0]?.kind === 'text','Teks saat tab lain terbuka');
    app.island.select('clipboard');
    await pause(350);
    check(app.str('last') !== 'clipboard','Riwayat tidak tampil otomatis saat hover');
    hit('Sematkan item');
    await set(new TextEncoder().encode('copy\nfile:///tmp/Partitur%20Piano.pdf'),'x-special/gnome-copied-files');
    await set('Catatan lama');
    await set('make test check package');
    await set(GLib.file_get_contents(cover(false,true).get_path())[1],'image/png');
    const link = 'https://example.org/musik';
    await set(link);
    await set(link);
    check(history.items.length === 6 && history.items[0].pinned && history.items[2].preview,'Sematan, duplikat, gambar dan berkas');
    await shot('clipboard',Math.round(app.island.popup.height)+18);
    const thumb = actor(a => a.accessible_name?.startsWith('Pratinjau gambar')).child;
    const frame = thumb.get_content_box();
    check(frame.get_width()>100 && Math.abs(frame.get_width()/frame.get_height()-3)<.06,'Miniatur gambar');
    const keyboard = Clutter.get_default_backend().get_default_seat().create_virtual_device(Clutter.InputDeviceType.KEYBOARD_DEVICE);
    hit('Pratinjau gambar');
    await pause(320);
    const photo = actor(a => a.has_style_class_name?.('calio-photo'));
    const bounds = photo.get_content_box();
    check(bounds.get_width()>500 && Math.abs(bounds.get_width()/bounds.get_height()-3)<.05,'Proporsi pratinjau gambar');
    check(await new Promise(resolve => cb.get_text(type,(_cb,text) => resolve(text === link))),'Pratinjau tidak menyalin');
    await shot('clipboard-preview',Math.round(app.island.popup.height)+18);
    for (const state of [Clutter.KeyState.PRESSED,Clutter.KeyState.RELEASED])
        keyboard.notify_keyval(GLib.get_monotonic_time(),Clutter.KEY_Escape,state);
    await pause(120);
    check(app.island.opened && !app.island.page.back && actor(a => a.text === link)?.mapped,'Escape kembali ke riwayat');
    hit('Berikutnya');
    check(actor(a => a.text === 'Catatan lama'),'Halaman berikutnya');
    hit('Sebelumnya');
    hit('Teks');
    check(actor(a => a.text === '3 item di RAM'),'Filter teks');
    hit('Lepas sematan');
    check(!history.items.some(item => item.pinned),'Lepas sematan');
    hit('Sematkan item');
    hit('Berkas');
    check(actor(a => a.text === 'Partitur Piano.pdf'),'Nama berkas');
    hit('Salin kembali');
    await pause(250);
    check(history.items.length === 6 && history.items[1].kind === 'file','Salin kembali berkas');
    hit('Clipboard');
    hit('Gambar');
    hit('Pratinjau gambar');
    await set(link);
    hit('Kembali');
    check(actor(a => a.text === '1 item di RAM') && !actor(a => a.text === link),'Filter dipertahankan saat ada salinan baru');
    hit('Pratinjau gambar');
    hit('Salin kembali');
    await pause(250);
    check(history.items.length === 6 && history.items[1].kind === 'image','Salin kembali PNG');
    hit('Tautan');
    await pause(120);
    hit('Salin kembali');
    await pause(200);
    const value = await new Promise(resolve => cb.get_text(type,(_cb,text) => resolve(text)));
    check(value === link && history.items.length === 6,'Salin kembali tautan');
    hit('Semua');
    hit('Cari');
    const entry = actor(a => a instanceof St.Entry);
    entry.text = 'METRONOM';
    for (const state of [Clutter.KeyState.PRESSED,Clutter.KeyState.RELEASED])
        keyboard.notify_keyval(GLib.get_monotonic_time(),Clutter.KEY_Left,state);
    await pause(150);
    check(app.island.tab === 'clipboard' && global.stage.get_key_focus() === entry.clutter_text,'Panah dalam kolom pencarian');
    check(actor(a => a.text === '1 item di RAM') && !actor(a => a.text === link),'Pencarian Clipboard');
    hit('Cari');
    hit('Gambar');
    hit('Hapus item');
    check(!history.items.some(item => item.kind === 'image'),'Hapus satu gambar');
    hit('Semua');
    hit('Hapus yang tidak');
    await pause(180);
    const confirm = actor(a => a instanceof St.Button && a.child?.text?.startsWith?.('Hapus yang tidak'));
    check(confirm?.mapped && history.items.length === 5,'Konfirmasi bersihkan');
    confirm.emit('clicked',1);
    check(history.items.length === 1 && history.items[0].pinned,'Bersihkan kecuali sematan');
    hit('Matikan dan hapus');
    await pause(160);
    actor(a => a instanceof St.Button && a.child?.text?.startsWith?.('Matikan dan hapus')).emit('clicked',1);
    await pause(350);
    check(!app.clipboard && history.dead && !history.items.length,'Nonaktifkan dan lupakan riwayat');
    hit('Aktifkan riwayat');
    await pause(350);
    check(app.clipboard?.items.length === 0,'Tidak mengimpor salinan lama');
    await set('Sementara');
    app.settings.set_strv('hidden',['clipboard']);
    await pause(300);
    check(!app.clipboard && !app.island.tabs.includes('clipboard'),'Sembunyikan dan hentikan riwayat');
    app.settings.reset('hidden');
    app.settings.reset('clipboard-history');
    await pause(350);
    console.log('CALIO CLIPBOARD PASS');
}

async function pasteChecks(app) {
    const island = app.island;
    island.close(true);
    Main.overview.hide();
    const cb = St.Clipboard.get_default(), type = St.ClipboardType.CLIPBOARD;
    const hit = name => {
        const b = findActor(island.body,a => a instanceof St.Button && a.mapped && a.accessible_name?.startsWith(name));
        check(b, 'Aksi Clipboard '+name);
        b.emit('clicked',1);
    };
    for (const version of [4,3]) {
        const value = version === 4 ? 'teks uji Calio' : 'https://example.org/test';
        const child = Gio.Subprocess.new(['gjs','-c',`
            imports.gi.versions.Gtk = '${version}.0';
            const {Gtk, GLib} = imports.gi;
            const modern = Gtk.MAJOR_VERSION === 4;
            if (modern) Gtk.init(); else Gtk.init(null);
            const win = new Gtk.Window({title:'Paste QA'});
            const field = modern ? new Gtk.Entry() : new Gtk.TextView();
            if (modern) win.set_child(field); else { win.add(field); win.show_all(); }
            const buffer = field.get_buffer();
            buffer.connect(modern ? 'notify::text' : 'changed', () => win.title = 'QA '+buffer.text);
            if (modern) {
                const Gdk = imports.gi.Gdk;
                const keys = new Gtk.EventControllerKey({propagation_phase:Gtk.PropagationPhase.CAPTURE});
                keys.connect('key-pressed',(_keys,sym,_code,mods) => {
                    if (sym !== Gdk.KEY_v || !(mods & Gdk.ModifierType.CONTROL_MASK)) return false;
                    const board = win.get_clipboard();
                    const mime = ['image/png','text/uri-list','x-special/gnome-copied-files'].find(
                        type => board.get_formats().contain_mime_type(type));
                    if (!mime) return false;
                    board.read_async([mime],0,null,(cb,result) => {
                        const [stream,type] = cb.read_finish(result);
                        stream.read_bytes_async(65536,0,null,(s,r) => {
                            const bytes = s.read_bytes_finish(r);
                            win.title = type+' '+GLib.compute_checksum_for_bytes(GLib.ChecksumType.SHA256,bytes);
                        });
                    });
                    return true;
                });
                win.add_controller(keys);
            }
            win.present();
            field.grab_focus();
            new GLib.MainLoop(null,false).run();
        `],Gio.SubprocessFlags.NONE);
        try {
            for (let i=0;i<30 && global.display.focus_window?.title !== 'Paste QA';i++) await pause(100);
            const target = global.display.focus_window;
            check(target?.title === 'Paste QA','Fokus target GTK'+version);
            app.clipboard.clear();
            cb.set_text(type,value);
            await pause(220);
            island.open(true,'clipboard');
            await pause(360);
            if (version === 4) {
                hit('Cari');
                await pause(120);
                check(global.stage.get_key_focus()?.editable,'Fokus pencarian sebelum tempel');
            }
            hit('Salin dan tempel');
            await pause(550);
            check(!island.opened && global.display.focus_window === target && target.title === 'QA '+value,
                'Tempel GTK'+version+' fokus='+global.display.focus_window?.title+' judul='+target.title);
            console.log('CALIO PASTE GTK'+version+' PASS');
            if (version === 4) {
                const encode = str => new TextEncoder().encode(str);
                for (const [mime,data] of [
                    ['image/png',GLib.file_get_contents(cover(false,true).get_path())[1]],
                    ['text/uri-list',encode('https://example.org/test\r\n')],
                    ['x-special/gnome-copied-files',encode('copy\nfile:///tmp/Calio%20QA.pdf')],
                ]) {
                    const bytes = new GLib.Bytes(data);
                    app.clipboard.clear();
                    cb.set_content(type,mime,bytes);
                    await pause(320);
                    const original = app.clipboard.items[0];
                    check(original?.mime === mime && original.bytes.equal(bytes),'Simpan format '+mime);
                    island.open(true,'clipboard');
                    await pause(300);
                    if (original.kind === 'file') hit('Berkas');
                    await pause(90);
                    hit('Salin dan tempel');
                    await pause(500);
                    check(target.title === mime+' '+GLib.compute_checksum_for_bytes(GLib.ChecksumType.SHA256,bytes),
                        'Format atau byte berubah saat menempel '+mime+' di GTK4');
                }
                const before = target.title;
                cb.set_text(type,'A');
                await pause(200);
                island.open(true,'clipboard');
                await pause(300);
                hit('Salin dan tempel');
                cb.set_text(type,'B');
                await pause(400);
                check(target.title === before,'Batal ketika clipboard berubah');
                console.log('CALIO PASTE MIME PASS');
            }
        } finally { child.force_exit(); }
        await pause(250);
    }
    app.clipboard.clear();
}

async function batteryChecks(app) {
    const {island,monitor} = app;
    const {battery,displayBattery,profile} = monitor;
    const visible = text => findActor(island.body,a => a.text === text && a.mapped);
    try {
        monitor.battery = {pct:62,charging:true,time:3600,watts:24.5,health:96};
        monitor.profile = 'balanced';
        monitor.displayBattery = {Energy:31,EnergyFull:50};
        island.update('battery');
        await pause(150);
        check(visible('24.5 W') && visible('31.0 / 50.0 Wh') && visible('Penuh dalam 1 j 0 mnt') &&
            visible('Seimbang').get_transformed_position()[0] > 900,'Detail daya horizontal');
        await shot('battery-charging',Math.round(island.popup.height)+12);
        monitor.battery = null;
        island.update('battery');
        await pause(150);
        check(!visible('24.5 W') && !visible('Energi') && !visible('Kesehatan') && visible('Seimbang') &&
            visible('Baterai tidak terdeteksi'),'Tanpa baterai');
    } finally {
        Object.assign(monitor,{battery,displayBattery,profile});
        island.update('battery');
    }
}

async function lyricChecks(app,title,player) {
    const lyrics = app.media.lyrics;
    let requests = 0, mode = 'synced';
    const song = ['Kita berangkat sebelum terang','Meniti pasir yang masih dingin','Ombak pagi memanggil kita',
        'Kau titipkan lagu pada angin','Lalu kita ikut bernyanyi','Di tepi laut yang mulai biru',
        'Sampai perahu kecil itu pulang','Kita melukis nama di buih yang sebentar lagi hilang','Di ujung dermaga','Kita tertawa'];
    const seconds = [0,4,8,16,20,24,32,36,40,44];
    const record = {trackName:title,artistName:'Calio',albumName:'Pasang Surut',
        syncedLyrics:song.map((text,i) => '[00:'+String(seconds[i]).padStart(2,'0')+'.00]'+text).join('\n')};
    const server = new Soup.Server();
    server.add_handler(null,(_server,message,path,query) => {
        requests++;
        check(query.track_name === title && (query.artist_name === 'Calio' || path === '/api/search'),'Metadata kueri lirik');
        message.set_status(mode === 'missing' ? 404 : mode === 'rate' ? 429 : 200,null);
        if (mode === 'rate') message.get_response_headers().append('Retry-After','2');
        const value = path === '/api/search' ? [{trackName:'Kosong',plainLyrics:'',syncedLyrics:''},
            {...record,syncedLyrics:null,plainLyrics:'Teks uji biasa\n'.repeat(40)}] : mode === 'instrumental' ? {instrumental:true} : record;
        message.set_response(mode === 'invalid' ? 'text/html' : 'application/json',Soup.MemoryUse.COPY,
            mode === 'invalid' ? '<html>fixture</html>' : mode === 'oversized' ? ' '.repeat(524289) : JSON.stringify(value));
    });
    server.listen_local(0,Soup.ServerListenOptions.IPV4_ONLY);
    const base = server.get_uris()[0].to_string().replace(/\/$/,'');
    const session = lyrics.session;
    session.proxy_resolver = new Gio.SimpleProxyResolver({default_proxy:null});
    lyrics.session = {
        send_async(message,...args) {
            const uri = message.get_uri();
            message.set_uri(GLib.Uri.parse(base+uri.get_path()+'?'+uri.get_query(),GLib.UriFlags.ENCODED));
            session.send_async(message,...args);
        },
        abort() { session.abort(); },
    };
    try {
        check(!app.bool('lyrics-online') && !requests,'Lirik daring awalnya mati');
        const track = findActor(app.island.body,a => a.has_style_class_name?.('calio-music-track'));
        check(track.get_last_child().get_transformed_position()[0] > track.get_first_child().get_transformed_position()[0],
            'Judul dan sampul berdampingan');
        const slider = findActor(app.island.body,a => a.has_style_class_name?.('calio-seek'));
        check(slider?.get_theme_node().get_length('-barlevel-height') === 3*app.island.scale,'Progress musik tipis');
        await shot('music-playing',Math.round(app.island.popup.height)+18);
        findActor(app.island.body,a => a.accessible_name === 'Karaoke').emit('clicked',1);
        await pause(300);
        check(app.island.popup.width > 850 && app.island.popup.x >= 0 &&
            app.island.popup.x+app.island.popup.width <= 1280,'Karaoke melebar dalam batas monitor');
        check(!requests && !app.bool('lyrics-online'),'Karaoke tidak mengaktifkan jaringan tanpa opsi lirik');
        const control = name => findActor(app.island.body,a => a.accessible_name === name);
        control('Aktifkan lirik').emit('clicked',1);
        await pause(1000);
        const panel = findActor(app.island.body,a => a.has_style_class_name?.('calio-lyrics'));
        check(panel.get_theme_node().get_background_color().alpha === 0,'Lirik tanpa lapisan kaca tambahan');
        const lyricScroll = findActor(app.island.body,a => a.has_style_class_name?.('calio-karaoke-scroll'));
        const verses = lyricScroll.child;
        const current = () => findActor(verses,a => a.has_style_class_name?.('calio-lyric-current'));
        check(lyrics.status === 'ready' && requests === 1 && lyrics.lines.length === song.length,
            'Permintaan lirik sinkron: '+lyrics.status+', '+requests+' requests, '+lyrics.lines.length+' lines');
        check(lyricScroll.mapped && current()?.child?.text === song[2],'Baris lirik mengikuti posisi');
        check(lyricScroll.get_transformed_position()[0] > track.get_transformed_position()[0]+track.width,
            'Lirik di kanan kontrol');
        const pointer = Clutter.get_default_backend().get_default_seat().create_virtual_device(Clutter.InputDeviceType.POINTER_DEVICE);
        const wheel = async direction => {
            const [x,y] = lyricScroll.get_transformed_position();
            pointer.notify_absolute_motion(GLib.get_monotonic_time(),x+lyricScroll.width/2,y+lyricScroll.height/2);
            await pause(120);
            pointer.notify_discrete_scroll(GLib.get_monotonic_time(),direction,Clutter.ScrollSource.WHEEL);
            await pause(250);
            pointer.notify_absolute_motion(GLib.get_monotonic_time(),640,720);
        };
        const centered = () => Math.abs(current().y+current().height/2-lyricScroll.vadjustment.value-lyricScroll.height/2)<4;
        await shot('karaoke',Math.round(app.island.popup.height)+18);
        app.media.call('SetPosition',new GLib.Variant('(ox)',['/test/1',23000000]));
        await pause(500);
        check(current()?.child?.text === song[4],'Baris aktif setelah seek');
        check(lyricScroll.vadjustment.value > 0,'Gulir setelah seek '+JSON.stringify(lyricScroll.vadjustment.get_values()));
        check(centered(),'Baris aktif berada di tengah');
        await wheel(Clutter.ScrollDirection.UP);
        await pause(720);
        check(current()?.child?.text === song[5] && !centered(),'Gulir manual memberi waktu membaca');
        await pause(3450);
        check(centered(),'Kembali mengikuti lagu setelah gulir manual '+[app.media.position,current()?.y,lyricScroll.vadjustment.value]);
        verses.get_child_at_index(6).emit('clicked',1);
        await pause(500);
        check(current()?.child?.text === song[6] && app.media.position >= seconds[6]*1e6,'Lompat ke lirik yang dipilih');
        await shot('karaoke-seek',Math.round(app.island.popup.height)+18);
        const cool = app.island.surface.style;
        player.change(title,cover(true),false);
        await pause(600);
        check(app.island.surface.style !== cool && app.media.tint[0] > app.media.tint[1] && requests === 1,
            'Kaca Karaoke mengikuti sampul baru tanpa permintaan lirik tambahan');
        await shot('karaoke-warm',Math.round(app.island.popup.height)+18);
        check(current() instanceof St.Label && current().text === song[6] && centered(),'Pemutar tanpa seek tetap mengikuti lirik');
        player.change(title,cover(false));
        await pause(350);
        control('Versi lain').emit('clicked',1);
        await pause(850);
        check(lyrics.status === 'matches' && lyrics.matches.length === 1,'Pilihan versi lirik');
        verses.get_first_child().emit('clicked',1);
        check(lyrics.status === 'ready' && !current() && verses.get_first_child().text.startsWith('Teks uji biasa'),
            'Lirik teks tanpa waktu');
        await pause(250);
        await wheel(Clutter.ScrollDirection.DOWN);
        check(app.island.tab === 'music' && lyricScroll.vadjustment.value > 0,'Gulir lirik tanpa berpindah tab');
        const video = {title:'Calio - '+title+' (Official Video) | HD',artist:'Channel',youtube:true};
        const prior = requests;
        lyrics.load(video);
        lyrics.load(video);
        await pause(720);
        check(lyrics.status === 'ready' && requests === prior+1,'Satu pencarian otomatis video');
        lyrics.load({...video,title:'Artis lain - '+title});
        await pause(720);
        check(lyrics.status === 'missing','Hasil judul sama tanpa kecocokan artis atau durasi');
        for (const [next,status] of [['missing','missing'],['instrumental','instrumental'],['invalid','error'],
            ['oversized','error'],['rate','rate']]) {
            mode = next;
            lyrics.clear();
            lyrics.load(app.media.info);
            await pause(850);
            check(lyrics.status === status,'Status penyedia lirik '+status);
        }
        const before = requests;
        lyrics.search();
        await pause(400);
        check(requests === before,'Menghormati Retry-After');
        lyrics.retryAt = 0;
        lyrics.clear();
        lyrics.load(app.media.info);
        control('Matikan lirik daring').emit('clicked',1);
        app.media.choose();
        await pause(400);
        check(lyrics.status === 'off' && !lyricScroll.visible && control('Aktifkan lirik').mapped && requests === before,
            'Mematikan lirik menghentikan akses daring');
        findActor(app.island.body,a => a.accessible_name === 'Kembali ke pemutar').emit('clicked',1);
        await pause(250);
        check(app.island.popup.width === 868 && !panel.visible,'Kembali ke ukuran pemutar biasa');
        findActor(app.island.body,a => a.accessible_name === 'Karaoke').emit('clicked',1);
        app.island.select('system');
        await pause(250);
        check(app.island.popup.width === 868 && app.island.surface.style === app.island.glassStyle,'Lebar dan warna awal dipulihkan');
        app.island.select('music');
        await pause(250);
        console.log('CALIO KARAOKE PASS');
        console.log('CALIO LYRICS PASS');
    } finally {
        app.settings.reset('lyrics-online');
        lyrics.session = session;
        server.disconnect();
    }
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
    check(!app.island.content.get_effect('calio-blur') && !!app.island.surface.get_effect('calio-blur'),
        'Blur terpisah dari tombol dan isi');
    await pause(3600);
    check(!app.island.toast.visible,'Toast menutupi jam');
    await shot('idle',66);
    check(app.island.trigger.width < 340 && app.island.trigger.height <= 32,'Notch ringkas');
    await interactions(app);
    await backdropChecks(app);
    await movingWindow(app);
    for (const key of app.island.tabs) {
        open(key);
        await pause(key === 'network' ? 1550 : 450);
        const {width,height} = app.island.popup;
        console.log('CALIO SIZE',key,width,height);
        check(width <= 868 && height <= 790,'Batas layar');
        if (!['network','system','clipboard'].includes(key)) await shot(key, Math.round(height)+18);
        if (key === 'battery') await batteryChecks(app);
    }
    await clipboardChecks(app);
    await pasteChecks(app);
    open('focus');
    const focusChoices = findActor(app.island.body,a => a.has_style_class_name?.('calio-segments')).get_children();
    for (const i of [1,2,0,1,0]) focusChoices[i].emit('clicked',1);
    await pause(350);
    await shot('focus',Math.round(app.island.popup.height)+18);
    check(focusChoices.length === 3 && app.timer.mode === 'focus','Tombol fokus tidak menumpuk isi');
    console.log('CALIO GLASS PASS');
    open('calendar');
    findActor(app.island.body,a => a.accessible_name === 'Buka kalender GNOME').emit('clicked',1);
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
    Main.notify('Calio QA','Pesan percobaan yang panjang untuk memeriksa baris kedua notifikasi di dalam panel Calio. '.repeat(2));
    await pause(300);
    const rows = app.island.body.get_last_child();
    const row = rows.get_children().find(r => r.get_child_at_index(1)?.get_first_child()?.text === 'Calio QA');
    check(row,'Notifikasi baru');
    check(row.get_child_at_index(1).get_last_child().height > 20,'Pesan panjang membungkus ke baris berikutnya');
    row.get_last_child().emit('clicked',1);
    await pause(250);
    check(!Main.messageTray.getSources().flatMap(s => s.notifications).some(n => n.title === 'Calio QA'),'Tutup notifikasi');
    console.log('CALIO NOTIFICATIONS PASS');
    app.island.close(true);
    const title = 'Uji MPRIS — '+ 'judul panjang '.repeat(15);
    app.settings.set_boolean('low',true);
    app.settings.set_boolean('decoration',false);
    const stop = fixture(title);
    await pause(800);
    check(app.island.trackTitle.text === title && !app.island.opened,'Judul diperbarui saat notch tertutup');
    check(app.island.trackTitle.width < 110 && app.island.equalizer.width >= 64 &&
        app.island.equalizer.width <= 80 && app.island.trigger.width < 340,'Judul dibatasi dan indikator memanjang');
    check(app.island.sources.has('notch-bars'),'Indikator bergerak saat bermain');
    await shot('notch-music',66);
    const bars = app.island.equalizer;
    const [x,y] = bars.get_transformed_position().map(Math.round);
    const frame = async () => (await pixels(x,y,bars.width,bars.height)).copy().get_pixels();
    const first = await frame();
    await pause(240);
    const second = await frame();
    check(first.filter((v,i) => Math.abs(v-second[i])>24).length > 36,'Piksel indikator berubah di mode hemat');
    app.settings.reset('low');
    app.settings.reset('decoration');
    await pause(250);
    open('music');
    await pause(800);
    check(app.media.info?.title === title && app.media.position >= 9000000,'MPRIS posisi');
    check(app.media.art instanceof Gio.BytesIcon,'Dekode sampul lokal');
    const warm = app.island.surface.style;
    check(app.media.tint[0] > app.media.tint[1] && warm.includes('background-gradient-end'),'Warna kaca mengikuti sampul');
    stop.change('Ombak Pagi',null);
    await pause(250);
    check(!app.media.tint && app.island.surface.style === app.island.glassStyle,'Lagu tanpa sampul');
    stop.change('Ombak Pagi',cover(false));
    await pause(450);
    check(app.media.tint[1] > app.media.tint[0] && app.island.surface.style !== warm,'Perubahan warna kaca');
    app.island.select('home');
    await pause(420);
    const player = findActor(app.island.body,a => a.accessible_name?.startsWith('Musik Ombak Pagi'));
    check(player?.mapped && player.get_transformed_position()[0] > 430,'Lagu aktif di kanan Beranda');
    const month = findActor(app.island.body,a => a.has_style_class_name?.('calio-today'));
    check(month?.mapped && month.width >= 12 && month.get_transformed_position()[0] > 850,'Kalender di kanan');
    Main.notify('Kalender','Latihan pukul 16.00');
    await pause(180);
    check(findActor(app.island.body,a => a.mapped && a.text === 'Latihan pukul 16.00'),'Notifikasi masuk ke dasbor');
    await shot('home-playing',Math.round(app.island.popup.height)+18);
    const pauseButton = findActor(app.island.body,a => a.accessible_name === 'Jeda');
    const card = player.get_parent();
    const pointer = Clutter.get_default_backend().get_default_seat().create_virtual_device(Clutter.InputDeviceType.POINTER_DEVICE);
    const [cardX,cardY] = card.get_transformed_position();
    pointer.notify_absolute_motion(GLib.get_monotonic_time(),cardX-3,cardY+card.height/2);
    await pause(100);
    const idleTint = card.style;
    for (const [actor,dx,dy] of [[card,4,card.height/2],[player,10,10],[pauseButton,8,8]]) {
        const [ax,ay] = actor.get_transformed_position();
        pointer.notify_absolute_motion(GLib.get_monotonic_time(),ax+dx,ay+dy);
        await pause(100);
        check(card.hover && card.style !== idleTint,'Hover seluruh kartu musik');
    }
    pointer.notify_absolute_motion(GLib.get_monotonic_time(),cardX-3,cardY+card.height/2);
    await pause(100);
    check(!card.hover && card.style === idleTint,'Warna kartu kembali setelah hover');
    pauseButton.emit('clicked',1);
    await pause(200);
    check(!app.media.info.playing && pauseButton.accessible_name === 'Putar','Jeda di dasbor');
    pauseButton.emit('clicked',1);
    await pause(200);
    check(app.media.info.playing,'Lanjut dari dasbor');
    console.log('CALIO DASHBOARD PASS');
    player.emit('clicked',1);
    await pause(350);
    check(app.island.tab === 'music','Pintasan Musik di Beranda');
    await lyricChecks(app,'Ombak Pagi',stop);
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
    St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD,'Long preview '.repeat(80));
    await pause(200);
    open('home');
    check(!app.motion && app.lang.en && app.island.overflow && !Main.panel.get_effect('calio-blur'),'Preferensi');
    for (const key of app.island.tabs) {
        app.island.select(key);
        await pause(180);
        check(app.island.popup.width <= 350 && app.island.popup.height <= 790,'Ukuran kecil '+key);
        if (['home','battery','calendar','system','settings','clipboard'].includes(key))
            await shot('small-'+key,Math.round(app.island.popup.height)+18);
        if (key === 'clipboard')
            check(findActor(app.island.body,a => a.text === '1 item in memory'),'Satu item pada panel kecil');
        if (key === 'system') {
            findActor(app.island.content,a => a.accessible_name === 'More tabs').emit('clicked',1);
            await pause(150);
            check(app.island.more.visible && app.island.popup.height <= 790,'Menu tambahan muat di layar');
        }
    }
    app.island.close(true);
    for (const k of ['width','language','low','reduce-motion']) app.settings.reset(k);
    await pause(350);
    for (let i=0;i<3;i++) {
        const old = app.scope, history = app.clipboard;
        app.disable();
        check(history.dead && !history.items.length,'Riwayat dihapus saat disable');
        console.log('CALIO RESTORE',JSON.stringify([old.dead,old.sources.size,clock.visible,initial.clock,Main.panel.style,initial.style,!!Main.panel.get_effect('calio-blur')]));
        check(old.dead && !old.sources.size && clock.visible === initial.clock &&
            Main.panel.style === initial.style && !Main.panel.get_effect('calio-blur') &&
            dateContainer.get_parent() === initial.dateParent &&
            initial.dateParent.get_children().indexOf(dateContainer) === initial.dateIndex,'Panel tidak pulih');
        enable.call(app);
        await pause(150);
    }
    app.openPreferences();
    await pause(2000);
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
