import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {getMixerControl} from 'resource:///org/gnome/shell/ui/status/volume.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import {Scope} from './core/scope.js';
import {accents, expression, high, percent, Timer} from './core/model.js';
import {language} from './core/language.js';
import {Monitor} from './services/monitor.js';
import {Media} from './services/media.js';
import {Clipboard} from './services/clipboard.js';
import {Island} from './components/island.js';

export default class Calio extends Extension {
    bool(key) { return this.settings.get_boolean(key); }
    int(key) { return this.settings.get_int(key); }
    str(key) { return this.settings.get_string(key); }
    get low() { return this.bool('low') || this.str('material') === 'Performance'; }
    get motion() { return !this.bool('reduce-motion') && this.animations.enable_animations; }
    get decor() { return this.motion && !this.low && this.bool('decoration'); }
    get accent() { return accents[this.str('accent')]; }

    enable() {
        this.scope = new Scope();
        try {
            this.settings = this.getSettings();
            this.animations = St.Settings.get();
            this.flags = {};
            this.lang = language(this.settings);
            this.timer = new Timer(mode => this.int(mode) * 60);
            this.monitor = new Monitor(this);
            this.media = new Media(this);
            this.build();
            this.scope.on(this.settings, 'changed', (_settings, key) => this.onSettingChanged(key));
            this.scope.on(this.animations, 'notify::enable-animations', () => this.build());
            this.scope.on(Main.layoutManager, 'monitors-changed', () => this.scope.after('display', 200, () => this.build()));
            this.scope.on(Main.sessionMode, 'updated', () => {
                if (Main.sessionMode.isLocked || Main.sessionMode.isGreeter) {
                    this.island?.close(true);
                    this.clipboard?.clear();
                }
            });
            this.watchAlerts();
            console.log('Calio enabled');
        } catch (error) {
            this.disable();
            throw error;
        }
    }

    onSettingChanged(key) {
        if (key === 'last') return;
        if (key === 'clipboard-history' && !this.bool(key)) {
            this.stopClipboard();
            if (this.island?.tab === 'clipboard') this.island.select('clipboard');
            return;
        }
        if (key === 'cache-generation') {
            this.media.clearArt();
            this.update('art');
            return;
        }
        if (key === 'lyrics-online') {
            this.media.lyrics.clear();
            this.update('media');
            return;
        }

        const {timer} = this;
        if (key === timer.mode && timer.deadline === null && timer.left === timer.total)
            timer.reset();
        this.scope.after('rebuild', 80, () => this.build());
    }

    stopClipboard() {
        this.clipboard?.destroy();
        this.clipboard = null;
    }

    build() {
        if (!Main.layoutManager.primaryMonitor) return;
        const previous = this.island;
        const open = previous?.opened, pinned = previous?.pinned;
        previous?.destroy();
        this.lang = language(this.settings);
        this.island = new Island(this);
        if (this.bool('clipboard-history') && this.island.tabs.includes('clipboard'))
            this.clipboard ??= new Clipboard(this);
        else
            this.stopClipboard();
        this.island.mount();
        if (open) this.island.open(pinned, previous.tab, true);
        else this.monitor.schedule();
        this.tick();
    }

    watchAlerts() {
        const notify = (id, text) => this.island?.notice(id,text,0);
        const mixer = getMixerControl();
        const connectVolume = () => {
            this.volume?.destroy();
            this.volume = new Scope();
            const sink = mixer.get_default_sink();
            this.volume.on(sink, 'notify::volume', () =>
                notify('settings','Volume  ' + percent(sink.volume * 100 / mixer.get_vol_max_norm())));
        };
        this.scope.on(mixer, 'default-sink-changed', connectVolume);
        connectVolume();
        const brightness = () => {
            this.brightness?.destroy();
            this.brightness = new Scope();
            const scale = Main.brightnessManager?.globalScale;
            this.brightness.on(scale, 'notify::value', () =>
                notify('home',this.lang.t('Kecerahan','Brightness') + '  ' + percent(scale.value*100)));
        };
        this.scope.on(Main.brightnessManager, 'changed', brightness);
        brightness();
        this.scope.on(Main.screenshotUI, 'screenshot-taken', () =>
            notify('notifications', this.lang.t('Tangkapan layar dibuat','Screenshot taken')));
    }

    face(role, sleep, near) {
        if (!this.bool('expressions')) return 'normal';
        const hour = new Date().getHours();
        if (this.celebrate) return 'happy';
        if (this.island?.toast?.visible) return 'surprised';
        if (role === 'timer') return this.timer.mode === 'focus' ? 'focusing' : 'happy';
        const face = expression({...this.flags, sleep, near, charging: this.monitor.battery?.charging,
            playing: this.media.info?.playing, focus: this.timer.deadline !== null && this.timer.mode === 'focus'});
        if (face !== 'normal') return face;
        if (role === 'battery' && this.monitor.battery?.full) return 'happy';
        if (role === 'home') return hour < 5 || hour >= 21 ? 'sleepy' : hour < 11 ? 'happy' : 'normal';
        return face;
    }

    tick() {
        const now = Date.now();
        const left = this.timer.remaining(now);
        if (left === 0) {
            this.timer.next();
            this.celebrate = true;
            this.scope.after('celebrate',3000,() => {
                this.celebrate = false;
                this.island.update('clock');
            });
            this.island.notice('focus',this.lang.t('Sesi selesai!','Session complete!'),4);
        }
        const period = this.bool('seconds') || this.timer.deadline !== null ? 1000 : 60000;
        this.island.clock(now);
        this.island.update('clock');
        const next = this.timer.deadline === null ? period-now%period : Math.min(1000-now%1000, left%1000 || 1000);
        this.scope.after('clock',next+5,() => this.tick());
    }

    update(key) {
        if (!this.island || this.scope.dead) return;
        const {monitor, flags} = this;
        if (key === 'system' || key === 'heat') {
            this.checkSystemLimits();
        } else if (key === 'battery') {
            this.checkBattery(monitor.battery);
        } else if (key === 'network') {
            const name = monitor.net?.name ?? '';
            if (flags.net !== undefined && flags.net !== name)
                this.island.notice('network', name || this.lang.t('Tidak ada koneksi.', 'No connection.'), 1);
            flags.net = name;
        } else if (key === 'media') {
            const title = this.media.info?.title;
            if (flags.title && title && flags.title !== title)
                this.island.notice('music', title, 1);
            flags.title = title;
        }
        this.island.update(key);
    }

    checkSystemLimits() {
        const {monitor, flags} = this;
        const readings = [
            ['cpu', monitor.cpu, 'cpu-limit', 'CPU', '%'],
            ['ram', monitor.ram?.pct, 'ram-limit', 'RAM', '%'],
            ['hot', monitor.temp, 'heat-limit', this.lang.t('Suhu', 'Temperature'), ' °C'],
        ];
        for (const [flag, value, limit, name, unit] of readings) {
            const active = high(value, this.int(limit), flags[flag]);
            if (active && !flags[flag])
                this.island.notice('system', name + '  ' + Math.round(value) + unit, 2, flag);
            flags[flag] = active;
        }
    }

    checkBattery(battery) {
        const {flags, lang: {t}} = this;
        if (!battery) {
            flags.low = false;
            flags.plugged = undefined;
            return;
        }
        if (flags.plugged !== undefined && flags.plugged !== battery.plugged) {
            const message = battery.plugged
                ? t('Pengisi daya tersambung', 'Charger connected')
                : t('Pengisi daya dilepas', 'Charger unplugged');
            this.island.notice('battery', message, 1);
        }
        const limit = this.int('battery-limit') + (flags.low ? 3 : 0);
        const low = !battery.plugged && battery.pct <= limit;
        if (low && !flags.low)
            this.island.notice('battery', t('Baterai lemah  ', 'Low battery  ') + percent(battery.pct), 3, 'low');
        flags.low = low;
        flags.plugged = battery.plugged;
    }

    disable() {
        this.scope?.destroy();
        this.volume?.destroy();
        this.brightness?.destroy();
        this.monitor?.destroy();
        this.media?.destroy();
        this.stopClipboard();
        this.island?.destroy();
        this.scope = this.volume = this.brightness = this.timer = this.settings = this.animations =
            this.monitor = this.media = this.island = this.flags = null;
        this.celebrate = false;
    }
}
