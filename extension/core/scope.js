import GObject from 'gi://GObject';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

export const monotonic = () => GLib.get_monotonic_time() / 1e6;

export class Scope {
    cancel = new Gio.Cancellable();
    sources = new Map();
    cleanup = [];
    dead = false;

    on(obj, signal, fn) {
        if (!obj) return;
        const id = obj.connect(signal, fn);
        this.cleanup.push(() => obj instanceof GObject.Object ? GObject.signal_handler_disconnect(obj,id) : obj.disconnect(id));
    }
    stop(name) {
        if (this.sources.has(name)) GLib.Source.remove(this.sources.get(name));
        this.sources.delete(name);
    }
    after(name, ms, fn) {
        this.stop(name);
        if (this.dead) return;
        const id = GLib.timeout_add(GLib.PRIORITY_DEFAULT, Math.max(1, Math.round(ms)), () => {
            this.sources.delete(name);
            try { fn(); } catch (e) { console.error('Calio/' + name, e); }
            return GLib.SOURCE_REMOVE;
        });
        this.sources.set(name, id);
    }
    destroy() {
        if (this.dead) return;
        this.dead = true;
        this.cancel.cancel();
        for (const name of this.sources.keys()) this.stop(name);
        for (const fn of this.cleanup.reverse()) {
            try { fn(); } catch (e) { console.warn('Calio/cleanup', e); }
        }
        this.cleanup = [];
    }
}
