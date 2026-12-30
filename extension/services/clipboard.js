import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import GdkPixbuf from 'gi://GdkPixbuf';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Scope} from '../core/scope.js';
import {clipType, remember, textClip} from '../core/clips.js';

const clipboard = Meta.SelectionType.SELECTION_CLIPBOARD;

export function loadImage(bytes,width,height,cancel,done) {
    const stream = Gio.MemoryInputStream.new_from_bytes(bytes);
    GdkPixbuf.Pixbuf.new_from_stream_at_scale_async(stream,width,height,true,cancel,(_o,r) => {
        let pix;
        try { pix = GdkPixbuf.Pixbuf.new_from_stream_finish(r); }
        catch { return; } // Unsupported or cancelled image.
        if (!cancel.is_cancelled()) done(pix);
    });
}

export class Clipboard extends Scope {
    items = [];
    serial = 0;
    constructor(app) {
        super();
        this.app = app;
        this.selection = global.display.get_selection();
        this.on(this.selection,'owner-changed',(_s,type,owner) => {
            if (type !== clipboard) return;
            this.serial++;
            this.pending?.cancel();
            if (!owner || Main.sessionMode.isLocked || Main.sessionMode.isGreeter) return;
            const mime = clipType(this.selection.get_mimetypes(type) ?? []);
            if (mime) this.read(mime);
        });
    }

    read(mime) {
        const cancel = this.pending = new Gio.Cancellable();
        const format = mime.toLowerCase();
        const image = format.startsWith('image/');
        const limit = image ? 2*1024*1024 : 65536;
        const output = Gio.MemoryOutputStream.new_resizable();
        let size;
        const add = item => {
            if (!item || cancel.is_cancelled() || this.dead) return;
            remember(this.items,{...item,time:Date.now(),mime,size});
            if (this.app.island?.tab === 'clipboard') this.app.island.update('clipboard');
        };
        this.selection.transfer_async(clipboard,mime,limit+1,output,cancel,(source,result) => {
            try {
                source.transfer_finish(result);
                size = output.get_data_size();
                if (cancel.is_cancelled() || !size || size > limit) return;
                output.close(null);
                const bytes = output.steal_as_bytes();
                if (!image) {
                    const clip = textClip(format,new TextDecoder('utf-8',{fatal:true}).decode(bytes.get_data()));
                    if (clip) clip.bytes = bytes;
                    add(clip);
                    return;
                }
                // Restrict the decoder to the advertised raster formats.
                const magic = format === 'image/png' ? [137,80,78,71,13,10,26,10] : [255,216,255];
                const header = GLib.Bytes.new_from_bytes(bytes,0,Math.min(size,magic.length)).get_data();
                if (!magic.every((value,i) => header[i] === value)) return;
                loadImage(bytes,160,96,cancel,preview => add({kind:'image',text:'',bytes,preview}));
            } catch { /* The clipboard owner can exit during a transfer. */ }
        });
    }

    copy(item) {
        const cb = St.Clipboard.get_default();
        if (item.bytes) cb.set_content(St.ClipboardType.CLIPBOARD,item.mime,item.bytes);
        else cb.set_text(St.ClipboardType.CLIPBOARD,item.text);
    }

    paste(item) {
        const {island,lang:{t}} = this.app;
        const target = island.pasteTarget;
        this.copy(item);
        const serial = this.serial;
        island.close(true);
        const focused = () => global.display.focus_window === target;
        const safe = () => target && !island.dead && !island.opened && !Main.overview.visible &&
            !Main.sessionMode.isLocked && !Main.sessionMode.isGreeter && !Main.modalCount &&
            target.located_on_workspace(global.workspace_manager.get_active_workspace()) && !target.minimized;
        // A terminal can interpret Ctrl+V as a literal input command.
        const terminal = /terminal|console|kgx|ptyxis|alacritty|kitty|wezterm|ghostty|tilix|konsole|xterm/i.test(target?.get_wm_class() ?? '');
        let device;
        if (safe() && (!global.display.focus_window || focused())) {
            try {
                target.activate(global.get_current_time());
                // Wayland clients need the keyboard capability before receiving the first key.
                if (!terminal) {
                    const seat = global.stage.context.get_backend().get_default_seat();
                    device = seat.create_virtual_device(Clutter.InputDeviceType.KEYBOARD_DEVICE);
                }
            } catch { /* Copy remains available without a virtual keyboard. */ }
        }
        this.after('paste',150,() => {
            if (serial !== this.serial) {
                island.notice('clipboard',t('Clipboard berubah. Tempel dibatalkan.','Clipboard changed. Paste cancelled.'),3,'paste');
                return;
            }
            let sent = false;
            try {
                const masks = Clutter.ModifierType;
                const mods = masks.CONTROL_MASK | masks.SHIFT_MASK | masks.ALT_MASK | masks.SUPER_MASK;
                if (device && safe() && focused() && !global.stage.get_key_focus() && !(global.get_pointer()[2] & mods)) {
                    const key = (code,state) => device.notify_keyval(GLib.get_monotonic_time(),code,state);
                    const {PRESSED,RELEASED} = Clutter.KeyState;
                    key(Clutter.KEY_Control_L,PRESSED);
                    try {
                        key(Clutter.KEY_v,PRESSED);
                        key(Clutter.KEY_v,RELEASED);
                        sent = true;
                    } finally { key(Clutter.KEY_Control_L,RELEASED); }
                }
            } catch { /* The target or device can disappear before dispatch. */ }
            island.notice('clipboard',terminal ? t('Disalin · gunakan menu Tempel','Copied · use the Paste menu') :
                sent ? t('Disalin · Ctrl+V jika perlu','Copied · Ctrl+V if needed') :
                t('Disalin · tempel dengan Ctrl+V','Copied · paste with Ctrl+V'),3,'paste');
        });
    }

    clear(keepPinned = false) {
        this.pending?.cancel();
        this.items = keepPinned ? this.items.filter(item => item.pinned) : [];
    }

    destroy() {
        this.clear();
        super.destroy();
    }
}
