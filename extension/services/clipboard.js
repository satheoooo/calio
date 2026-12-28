import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';
import Meta from 'gi://Meta';
import GdkPixbuf from 'gi://GdkPixbuf';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Scope} from '../core/scope.js';
import {clipType, remember, textClip} from '../core/clips.js';

const clipboard = Meta.SelectionType.SELECTION_CLIPBOARD;

export class Clipboard extends Scope {
    items = [];
    constructor(app) {
        super();
        this.app = app;
        this.selection = global.display.get_selection();
        this.on(this.selection,'owner-changed',(_s,type,owner) => {
            if (type !== clipboard) return;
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
                    if (clip?.kind === 'file') clip.bytes = bytes;
                    add(clip);
                    return;
                }
                // Restrict the decoder to the advertised raster formats.
                const magic = format === 'image/png' ? [137,80,78,71,13,10,26,10] : [255,216,255];
                const header = GLib.Bytes.new_from_bytes(bytes,0,Math.min(size,magic.length)).get_data();
                if (!magic.every((value,i) => header[i] === value)) return;
                const stream = Gio.MemoryInputStream.new_from_bytes(bytes);
                GdkPixbuf.Pixbuf.new_from_stream_at_scale_async(stream,160,96,true,cancel,(_o,r) => {
                    try {
                        const pix = GdkPixbuf.Pixbuf.new_from_stream_finish(r);
                        if (cancel.is_cancelled()) return;
                        const [ok,thumbnail] = pix.save_to_bufferv('png',[],[]);
                        if (ok) add({kind:'image',text:'',bytes,preview:new Gio.BytesIcon({bytes:new GLib.Bytes(thumbnail)})});
                    } catch { /* Unsupported or cancelled image. */ }
                });
            } catch { /* The clipboard owner can exit during a transfer. */ }
        });
    }

    copy(item) {
        const cb = St.Clipboard.get_default();
        if (item.bytes) cb.set_content(St.ClipboardType.CLIPBOARD,item.mime,item.bytes);
        else cb.set_text(St.ClipboardType.CLIPBOARD,item.text);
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
