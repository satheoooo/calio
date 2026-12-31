import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import {Scope} from '../../extension/core/scope.js';
import {lyricLines, lyricIndex, lyricQuery, lyricMatch} from '../../extension/core/lyrics.js';
import {clipType,remember,textClip} from '../../extension/core/clips.js';
import * as model from '../../extension/core/model.js';
import {Alerts, Timer, batteryState, capacity, coverColor, cpuSample, cpuUsage, expression, high, mediaInfo, memory,
    monthGrid, ordered, speed, temperature, traffic, duration} from '../../extension/core/model.js';
let count = 0;
function test(name, condition) {
    if (!condition) throw new Error(name);
    print('✓ '+name);
    count++;
}
test('Nama aplikasi MPRIS dan Windows', model.playerName?.('org.mpris.MediaPlayer2.brave.instance158712') === 'Brave' &&
    model.playerName('org.mpris.MediaPlayer2.firefox.instance29') === 'Firefox' &&
    model.playerName('SpotifyAB.SpotifyMusic_zpdnekdrzrea0!Spotify') === 'Spotify' &&
    model.playerName('org.mpris.MediaPlayer2.vlc') === 'VLC' && model.playerName('') === '');
test('Aksen biru baku dan tema gelap', model.blue?.primary === '#60A5FA' && model.blue.hover === '#93C5FD' &&
    model.blue.active === '#2563EB' && model.blue.surface === '#252B36' && model.blue.background === '#161922');
const a = cpuSample('cpu  10 0 10 50 10 0 0 0 0 0');
const b = cpuSample('cpu  15 0 15 75 15 0 0 0 8 0');
test('CPU delta tanpa menghitung guest dua kali',cpuUsage(a,b) === 25);
test('CPU awal dan reset',cpuUsage(null,a) === null && cpuUsage(b,a) === null);
const cores = cpuSample('cpu 10 0 10 80\ncpu0 4 0 5 40\ncpu2 6 0 5 40\nintr 99',true);
const newCores = cpuSample('cpu 14 0 10 86\ncpu2 7 0 5 43\ncpu3 7 0 5 43',true);
test('CPU logis mengikuti ID saat ada CPU yang hilang atau baru',
    !a.cores && newCores.cores.size === 2 && cpuUsage(cores.cores.get(2),newCores.cores.get(2)) === 25 &&
    cpuUsage(cores.cores.get(3),newCores.cores.get(3)) === null);
test('Sampel CPU rusak tidak menghasilkan persentase',!cpuSample('cpu 2 x 3 4') && !cpuSample(null,true));
const mem = memory('MemTotal: 100 kB\nMemAvailable:  40 kB\nSwapTotal: 20 kB\nSwapFree: 10 kB');
test('RAM dan swap',mem.ram.used === 61440 && mem.swap.pct === 50 && memory('').ram === null);
test('Kapasitas penyimpanan',capacity(100,30).used === 70 && !capacity(0,0) && !capacity(50,60));
const data = (bytes,iface,now) => traffic('  '+iface+': '+bytes+' 0 0 0 0 0 0 0 10 0',iface,now);
const first = data(100,'eth0',2), second = data(320,'eth0',4);
test('Kecepatan memakai waktu nyata',speed(first,second).down === 110 && speed(first,second).up === 0);
test('VPN, loopback, putus, reset penghitung',!speed(first,data(400,'tun0',5)) && !data(10,'lo',2) &&
    !speed(null,first) && !speed(first,data(1,'eth0',5)));
test('Baterai dan perangkat tanpa baterai',batteryState({Type:2,IsPresent:true,Percentage:30,State:1}).charging &&
    !batteryState({IsPresent:false}) && !batteryState(null));
test('Sensor hilang bukan nol',temperature('51000') === 51 && temperature(null) === null && temperature('') === null &&
    temperature('n/a') === null);
const timer = new Timer(m => m === 'focus' ? 1500 : 300);
timer.toggle(1200);
test('Timer melampaui waktu setelah suspend',timer.remaining(2000000) === 0);
timer.toggle(1450);
timer.toggle(3000);
test('Jeda dan lanjut dengan sisa milidetik',timer.remaining(3200) === 1499550);
timer.next();
test('Jeda singkat',timer.mode === 'short' && duration(timer.left/1000) === '05:00');
for (let i=0;i<6;i++) timer.next();
test('Jeda panjang setelah empat sesi',timer.mode === 'long');
timer.next();
test('Kembali dari jeda panjang tanpa menambah sesi', timer.mode === 'focus' &&
    timer.rounds === 4 && timer.deadline === null && timer.left === 1500000);
test('Durasi sistem melintasi tengah malam dalam dua bahasa',
    model.elapsed(90060, id => id) === '1 hari 1 j 1 mnt' &&
    model.elapsed(3660, (_, en) => en) === '1h 1m');
test('Kabisat dan abad',monthGrid(2024,1,1).includes(29) && !monthGrid(2100,1,1).includes(29));
test('Pergantian tahun dan awal pekan',monthGrid(2022,12,0)[0] === 1 && monthGrid(2023,0,1)[6] === 1);
test('Prioritas wajah',expression({hot:true,focus:true}) === 'hot' && expression({playing:true}) === 'listening' &&
    expression({sleep:true}) === 'sleeping' && expression({}) === 'normal');
test('Histeresis',high(82,85,true) && !high(82,85,false) && !high(null,85,true));
const queue = new Alerts();
queue.push('wifi','wifi',1,0);
queue.push('wifi','wifi',1,1);
queue.push('focus','selesai',4,1);
test('Antrean, duplikasi dan kedaluwarsa',queue.take(5).key === 'focus' && queue.items.length === 1 && !queue.take(13000));
test('Urutan tab aman',ordered(['x','music','music'],['settings','home']).join(',') === 'music,system,network,battery,calendar,focus,clipboard,notifications,settings');
test('Sampul transparan dan warna dominan',coverColor([45,125,201,0],4) === null &&
    coverColor([255,255,255,40,128,176,44,132,180],3).join(',') === '42,130,178');
test('Clipboard menghindari penanda rahasia',!clipType(['text/plain','x-kde-passwordManagerHint']) &&
    !clipType(['application/x-sensitive','text/plain']) && clipType(['text/plain','image/png']) === 'image/png');
test('Tipe tautan dan nama berkas',textClip('text/plain','https://example.org').kind === 'link' &&
    textClip('text/uri-list','file:///tmp/a%20b.png\r\n').text === 'a b.png' &&
    !textClip('x-special/gnome-copied-files','cut\nfile:///tmp/x') && !textClip('text/plain','\0'));
const urls = [];
for (const mime of ['text/plain','text/uri-list'])
    remember(urls,{kind:'link',mime,text:'https://example.org',size:19});
test('Riwayat membedakan format dengan teks sama', urls.length === 2);
const images = [];
for (const value of [1, 2, 1])
    remember(images, {kind: 'image', mime: 'image/png', bytes: new GLib.Bytes([value]), size: 1});
test('Gambar dideduplikasi berdasarkan isi dan salinan terakhir di depan',
    images.length === 2 && images[0].bytes.equal(new GLib.Bytes([1])));
const clips = [];
remember(clips,{kind:'text',text:'pin',size:3});
clips[0].pinned = true;
for (let i=0;i<30;i++) remember(clips,{kind:'text',text:String(i),size:2});
remember(clips,{kind:'text',text:'pin',size:3});
test('Riwayat terbatas, sematan dan deduplikasi',clips.length === 24 && clips[0].pinned &&
    clips[1].text === '29' && clips.filter(c => c.text === 'pin').length === 1);
for (let i=0;i<5;i++) remember(clips,{kind:'image',text:String(i),size:2097152});
test('Riwayat maksimal 8 MiB',clips.length === 4 && clips[0].pinned);
test('Metadata kosong dan pemutar berhenti',!mediaInfo({Metadata:{}}) && !mediaInfo({PlaybackStatus:'Stopped',Metadata:{x:true}}) && !mediaInfo(null));
const lyrics = lyricLines('[ar:Calio]\n[00:03.50][00:08.500]Teks uji A\n[00:01.2]Teks uji B\n[00:06.00]\n[00:75]invalid');
const video = {title:'Calio - Ombak Pagi (Official Music Video) | HD',artist:'Label',youtube:true,length:180000000};
const track = {trackName:'Ombak Pagi',artistName:'Calio',duration:180};
test('Judul video dan nama kanal',lyricQuery(video).title === track.trackName &&
    lyricQuery(video).artist === 'Calio' && lyricQuery({title:'Ombak Pagi Song | Album'}).title === track.trackName &&
    lyricMatch(video,[track]) === track);
const unknown = {...video,title:'Ombak Pagi',artist:null};
test('Tanpa artis perlu satu kecocokan durasi',lyricMatch(unknown,[track]) === track &&
    !lyricMatch(unknown,[track,track]) && !lyricMatch(unknown,[{...track,duration:80}]) &&
    !lyricMatch(unknown,[{...track,trackName:'Berbeda'}]));
test('Parser lirik: urutan, stempel ganda, pecahan dan baris kosong',lyrics.length === 4 && lyrics[0].time === 1.2 &&
    lyrics[1].text === 'Teks uji A' && lyrics[2].text === '' && lyrics[3].time === 8.5);
test('Lirik mengikuti posisi, jeda awal dan seek mundur',lyricIndex(lyrics,0) === -1 && lyricIndex(lyrics,3.5) === 1 &&
    lyricIndex(lyrics,9) === 3 && lyricIndex(lyrics,2) === 0 && lyricIndex(lyrics,null) === -1);
test('Lirik kosong dan offset',!lyricLines(null).length && !lyricLines('teks biasa').length &&
    lyricLines('[offset:-1500]\n[00:01.00]Uji')[0].time === 0);
const settings = new Gio.Settings({schema_id:'org.gnome.shell.extensions.calio'});
const [,accentKeys] = settings.settings_schema.get_key('accent').get_range().recursiveUnpack();
test('Aksen bawaan biru dan setiap pilihan punya nama dan warna berbeda',
    model.accents[settings.get_string('accent')] === model.blue.primary &&
    accentKeys.every(key => model.accentNames[key] && /^#[0-9A-F]{6}$/.test(model.accents[key])) &&
    new Set(accentKeys.map(key => model.accents[key])).size === accentKeys.length);
const width = settings.settings_schema.get_key('width');
test('Batas skema',width.range_check(new GLib.Variant('i',456)) && !width.range_check(new GLib.Variant('i',0)));
const scope = new Scope();
let changed = 0;
scope.on(settings,'changed::width',() => changed++);
settings.set_int('width',400);
scope.after('timer',100,() => changed++);
scope.destroy();
scope.destroy();
settings.reset('width');
test('Pembersihan idempoten',changed === 1 && scope.cancel.is_cancelled() && !scope.sources.size);
print(count+' uji lulus.');
