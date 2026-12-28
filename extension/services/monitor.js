import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import NM from 'gi://NM';
import {Scope, monotonic} from '../core/scope.js';
import {batteryState, capacity, cpuSample, cpuUsage, memory, speed, temperature, traffic} from '../core/model.js';

function read(path, cancel) {
    return new Promise(resolve => {
        Gio.File.new_for_path(path).load_contents_async(cancel, (f, r) => {
            try { resolve(new TextDecoder().decode(f.load_contents_finish(r)[1])); }
            catch { resolve(null); }
        });
    });
}

function disk(cancel) {
    return new Promise(resolve => {
        Gio.File.new_for_path('/').query_filesystem_info_async('filesystem::size,filesystem::free,filesystem::used',
            GLib.PRIORITY_DEFAULT, cancel, (f, result) => {
                try {
                    const info = f.query_filesystem_info_finish(result);
                    const get = k => info.has_attribute('filesystem::' + k) ? info.get_attribute_uint64('filesystem::' + k) : null;
                    const stats = capacity(get('size'), get('free'));
                    if (stats && get('used') !== null) {
                        stats.used = get('used');
                        stats.pct = 100 * stats.used / stats.total;
                    }
                    resolve(stats);
                } catch { resolve(null); }
            });
    });
}

export function proxy(scope, type, name, path, iface, ready) {
    Gio.DBusProxy.new_for_bus(type, Gio.DBusProxyFlags.DO_NOT_AUTO_START, null,
        name, path, iface, scope.cancel, (_, result) => {
            try {
                const p = Gio.DBusProxy.new_for_bus_finish(result);
                if (!scope.dead) ready(p);
            } catch (e) {
                if (!scope.dead) console.debug('Calio / D-Bus ' + iface, e.message);
            }
        });
}

export function properties(p) {
    return Object.fromEntries((p.get_cached_property_names() ?? []).map(k =>
        [k, p.get_cached_property(k)?.recursiveUnpack()]));
}

export class Monitor extends Scope {
    cpuLine = [];
    ramLine = [];
    downLine = [];
    upLine = [];
    cores = [];
    net = null;
    constructor(app) {
        super();
        this.app = app;
        this.read = path => read(path, this.cancel);
        this.jobs = new Scope();
        this.connection = new Scope();
        this.cleanup.push(() => this.jobs.destroy(), () => this.connection.destroy());
        this.watchPower();
        NM.Client.new_async(this.cancel, (_, res) => {
            try {
                const client = NM.Client.new_finish(res);
                if (this.dead) return;
                this.client = client;
                for (const signal of ['notify::primary-connection', 'notify::active-connections', 'notify::state'])
                    this.on(client, signal, () => this.network());
                this.network();
            } catch (e) {
                if (!this.dead) console.debug('Calio / NetworkManager', e.message);
            }
        });
    }

    watchPower() {
        const watch = (p, fn) => {
            const update = () => { fn(properties(p)); this.app.update('battery'); };
            this.on(p, 'g-properties-changed', update);
            this.on(p, 'notify::g-name-owner', update);
            update();
        };
        const service = 'org.freedesktop.UPower';
        const device = service + '.Device';
        const root = '/org/freedesktop/UPower';
        const sync = () => {
            this.battery = batteryState(this.displayBattery);
            if (this.battery && this.physicalBattery?.IsPresent && this.physicalBattery.Capacity > 0)
                this.battery.health = this.physicalBattery.Capacity;
        };
        proxy(this, Gio.BusType.SYSTEM, service, root+'/devices/DisplayDevice', device,
            p => watch(p, data => { this.displayBattery = data; sync(); }));
        // DisplayDevice tidak selalu melaporkan kesehatan baterai fisik.
        proxy(this, Gio.BusType.SYSTEM, service, root, service, manager => {
            if (!manager.g_name_owner) return;
            manager.call('EnumerateDevices',null,Gio.DBusCallFlags.NO_AUTO_START,3000,this.cancel,(p,r) => {
                if (this.dead) return;
                try {
                    const batteries = p.call_finish(r).deepUnpack()[0].filter(path => path.includes('/battery_'));
                    if (batteries.length === 1) proxy(this,Gio.BusType.SYSTEM,service,batteries[0],device,
                        dev => watch(dev, data => { this.physicalBattery = data; sync(); }));
                } catch (e) { console.debug('Calio/UPower',e.message); }
            });
        });
        proxy(this, Gio.BusType.SYSTEM, 'org.freedesktop.UPower.PowerProfiles',
            '/org/freedesktop/UPower/PowerProfiles', 'org.freedesktop.UPower.PowerProfiles',
            p => watch(p, data => { this.profile = data.ActiveProfile; }));
    }

    network() {
        this.connection.destroy();
        const scope = this.connection = new Scope();
        const active = this.client.get_active_connections().filter(c => c.get_state() === NM.ActiveConnectionState.ACTIVATED);
        const primary = this.client.get_primary_connection() ?? active.find(c => c.get_default() || c.get_default6());
        const hasLink = c => c?.get_devices().some(d => d instanceof NM.DeviceWifi || d instanceof NM.DeviceEthernet);
        const physical = hasLink(primary) ? primary : active.find(hasLink);
        const dev = (physical ?? primary)?.get_devices()[0];
        const iface = dev?.get_ip_iface() || dev?.get_iface();
        if (this.net?.iface !== iface) {
            this.previous = this.rate = null;
            this.downLine = [];
            this.upLine = [];
            this.origin = this.totals = null;
        }
        const ap = dev?.get_active_access_point?.();
        if (dev instanceof NM.DeviceWifi) scope.on(dev, 'notify::active-access-point', () => this.network());
        const update = () => {
            const vpn = active.find(c => c.get_vpn() || c.get_connection_type() === 'wireguard');
            this.net = iface && iface !== 'lo' && primary ? {
                iface, name: ap?.get_ssid() ? NM.utils_ssid_to_utf8(ap.get_ssid().get_data()) : (physical ?? primary).get_id(),
                strength: ap?.get_strength(), vpn: vpn?.get_id(), wired: dev instanceof NM.DeviceEthernet,
            } : null;
            this.app.update('network');
        };
        scope.on(ap, 'notify::strength', update);
        update();
        this.schedule();
    }

    async findSensors() {
        const scan = async (path, suffix, pattern) => {
            for (let n = 0; n < 32 && !this.dead; n++) {
                const name = await this.read(path + n + suffix);
                if (pattern.test(name?.trim() ?? '')) return path + n;
            }
            return null;
        };
        const hw = await scan('/sys/class/hwmon/hwmon', '/name', /^(k10temp|coretemp|zenpower|cpu_thermal)$/);
        if (hw) this.tempPath = hw + '/temp1_input';
        else {
            const zone = await scan('/sys/class/thermal/thermal_zone', '/type', /cpu|x86_pkg_temp/i);
            if (zone) this.tempPath = zone + '/temp';
        }
        const gpu = await scan('/sys/class/drm/card', '/device/vendor', /^0x1002$/);
        if (gpu) this.gpuPath = gpu + '/device/gpu_busy_percent';
    }

    schedule() {
        this.jobs.destroy();
        const job = this.jobs = new Scope();
        job.after('mount',100,() => this.start(job));
    }

    start(job) {
        const {app} = this;
        const tab = app.island?.opened ? app.island.tab : null;
        const visible = tab === 'system' || tab === 'home';
        const background = app.bool('alerts') || (app.bool('mascot') && app.bool('expressions'));
        const factor = app.low ? 2 : 1;
        const poll = (key, sec, fn) => {
            const tick = async () => {
                try {
                    await fn();
                    if (!job.dead) app.update(key);
                } catch (e) { if (!job.dead) console.warn('Calio/' + key, e); }
                if (!job.dead) job.after(key, factor * sec * 1000, tick);
            };
            tick();
        };
        const add = (list, value) => {
            if (!Number.isFinite(value)) return;
            list.push(value);
            if (list.length > (app.low ? 20 : 60)) list.shift();
        };
        const load = path => read(path, job.cancel);
        if (tab === 'system' && this.processor === undefined) {
            load('/proc/cpuinfo').then(text => {
                if (job.dead) return;
                this.processor = text?.match(/^(?:model name|Hardware)\s*:[ \t]*(.+)$/m)?.[1].trim() ?? null;
                app.update('system');
            });
        }
        if (visible || background) {
            this.sensors ??= this.findSensors();
            poll('system', visible ? app.int('refresh') : app.int('background'), async () => {
                const [cpu, mem, uptime, gpu] = await Promise.all([load('/proc/stat'), load('/proc/meminfo'),
                    tab === 'system' && load('/proc/uptime'), tab === 'system' && this.gpuPath && load(this.gpuPath)]);
                if (job.dead) return;
                const sample = cpuSample(cpu,tab === 'system');
                this.cpu = cpuUsage(this.sample, sample);
                this.cores = Array.from(sample?.cores ?? [],([id,times]) =>
                    ({id,usage:cpuUsage(this.sample?.cores?.get(id),times)}));
                this.sample = sample;
                Object.assign(this, memory(mem));
                this.uptime = uptime ? parseFloat(uptime) : null;
                this.gpu = gpu && /^\d+$/.test(gpu.trim()) && Number(gpu) <= 100 ? Number(gpu) : null;
                if (visible) {
                    add(this.cpuLine, this.cpu);
                    add(this.ramLine, this.ram?.pct);
                }
            });
            poll('heat', visible ? app.int('sensors') : Math.max(15, app.int('background')), async () => {
                await this.sensors;
                if (job.dead) return;
                const temp = this.tempPath ? await load(this.tempPath) : null;
                if (!job.dead) this.temp = temperature(temp);
            });
        }
        if (tab === 'system') poll('disk', app.int('storage-rate'), async () => {
            const stats = await disk(job.cancel);
            if (!job.dead) this.disk = stats;
        });
        if (tab === 'network' && this.net) {
            this.previous = this.rate = null;
            poll('network', app.int('network-rate'), async () => {
                const data = await load('/proc/net/dev');
                if (job.dead) return;
                const now = traffic(data, this.net.iface, monotonic());
                this.rate = speed(this.previous, now);
                this.previous = now;
                if (now && !speed(this.origin, now)) this.origin = now;
                this.totals = now ? {down:now.down-this.origin.down,up:now.up-this.origin.up} : null;
                add(this.downLine, this.rate?.down);
                add(this.upLine, this.rate?.up);
            });
        }
    }
}
