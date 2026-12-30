import St from 'gi://St';
import Clutter from 'gi://Clutter';
import Cogl from 'gi://Cogl';
import Gio from 'gi://Gio';
import Pango from 'gi://Pango';
import {action, box, button, centered, label, redrawGlass, symbol} from '../components/ui.js';
import {bytes} from '../core/model.js';
import {loadImage} from '../services/clipboard.js';

function imageContent(pix) {
    const content = St.ImageContent.new_with_preferred_size(pix.width,pix.height);
    content.set_bytes(global.stage.context.get_backend().get_cogl_context(),pix.read_pixel_bytes(),
        pix.has_alpha ? Cogl.PixelFormat.RGBA_8888 : Cogl.PixelFormat.RGB_888,pix.width,pix.height,pix.rowstride);
    return content;
}

export function clipboard(app,container,scope) {
    const {t,locale} = app.lang, history = app.clipboard;
    const body = box(true,'calio-section');
    container.add_child(body);
    if (!history) {
        body.add_child(centered(symbol('edit-paste',34)));
        body.add_child(centered(label(t('Riwayat Clipboard nonaktif','Clipboard history is off'),'calio-heading')));
        body.add_child(centered(button(t('Aktifkan riwayat','Enable history'),() => app.settings.set_boolean('clipboard-history',true))));
        return;
    }
    const kinds = {
        all:[t('Semua','All'),'view-grid'],
        text:[t('Teks','Text'),'text-x-generic'],
        link:[t('Tautan','Links'),'insert-link'],
        image:[t('Gambar','Images'),'image-x-generic'],
        file:[t('Berkas','Files'),'folder'],
    };
    const perPage = Math.max(1,Math.floor((app.island.width-28)/190));
    let files = false, kind = 'all', page = 0;
    const row = box(false,'calio-clips');
    const entry = new St.Entry({style_class:'calio-search',can_focus:true,
        hint_text:t('Cari di riwayat','Search history'),accessible_name:t('Cari di riwayat','Search history'),visible:false});
    const query = entry.clutter_text;
    query.connect('text-changed',() => { page = 0; show(); });
    const switchTo = value => { files = value; page = 0; show(); };
    const main = button('Clipboard',() => switchTo(false),null,'calio-segment');
    const file = button(kinds.file[0],() => switchTo(true),null,'calio-segment');
    const sections = box(false,'calio-segments',main,file);
    const filters = box(false,'calio-segments');
    const choices = ['all','text','link','image'];
    for (const k of choices) {
        const [title,name] = kinds[k];
        filters.add_child(action(app,title,name,() => { kind = k; page = 0; show(); }));
    }
    const search = action(app,t('Cari','Search'),'system-search',() => {
        entry.visible = !entry.visible;
        search.checked = entry.visible;
        if (entry.visible) query.grab_key_focus();
        else { entry.text = ''; search.grab_key_focus(); }
    });
    const clearTitle = t('Hapus yang tidak disematkan','Clear unpinned');
    const confirm = button(clearTitle,() => {
        history.clear(true);
        page = 0;
        show();
    });
    confirm.hide();
    const clear = action(app,clearTitle,'user-trash',() => { confirm.visible = !confirm.visible; });
    const tools = box(false,'calio-tight',search,clear);
    const bar = box(false,'calio-row',sections);
    if (app.island.width >= 530) bar.add_child(filters);
    bar.add_child(new St.Widget({x_expand:true}));
    bar.add_child(tools);
    body.add_child(bar);
    if (app.island.width < 530) body.add_child(filters);
    body.add_child(entry);
    body.add_child(confirm);
    body.add_child(row);
    const message = label('','calio-sub',true);
    const back = action(app,t('Sebelumnya','Previous'),'go-previous',() => { page--; show(); });
    const next = action(app,t('Berikutnya','Next'),'go-next',() => { page++; show(); });
    const counter = label('','calio-sub');
    const pagination = box(false,'calio-tight',back,counter,next);
    const stop = action(app,t('Matikan dan hapus riwayat','Turn off and erase history'),'preferences-system-privacy',() => {
        stopConfirm.visible = !stopConfirm.visible;
    });
    const stopConfirm = button(stop.accessible_name,() => app.settings.set_boolean('clipboard-history',false));
    stopConfirm.hide();
    body.add_child(box(false,'calio-row',message,pagination,stop));
    body.add_child(stopConfirm);

    const paste = item => action(app,t('Salin dan tempel','Copy and paste'),'edit-copy',() => history.paste(item),'calio-mini');
    let selected, loading, changed;
    scope.cleanup.push(() => loading?.cancel());
    function enlarge(item,thumb,copy) {
        const cancel = loading = new Gio.Cancellable();
        selected = item;
        changed = false;
        const height = Math.min(360,Math.round((app.island.width-40)*item.preview.height/item.preview.width));
        const image = new St.Widget({content:imageContent(item.preview),content_gravity:Clutter.ContentGravity.RESIZE_ASPECT,
            style:'height:'+height+'px;',style_class:'calio-photo'});
        const close = action(app,t('Kembali','Back'),'go-previous',() => scope.back());
        const title = label(kinds.image[0]+'   ·   '+bytes(item.size),'calio-heading',true);
        const again = action(app,t('Salin kembali','Copy again'),'edit-paste',() => { scope.back(); copy(); });
        const view = box(true,'calio-row',box(false,'calio-row',close,title,again,paste(item)),image);
        scope.back = () => {
            cancel.cancel();
            scope.back = selected = loading = null;
            view.destroy();
            body.show();
            if (changed) {
                show();
                main.grab_key_focus();
            } else thumb.grab_key_focus();
            redrawGlass(body);
        };
        body.hide();
        container.add_child(view);
        close.grab_key_focus();
        const scale = app.island.scale;
        loadImage(item.bytes,(app.island.width-40)*scale,height*scale,cancel,pix => {
            image.content = imageContent(pix);
            redrawGlass(image);
        });
        redrawGlass(view);
    }

    function card(item) {
        const [name,glyph] = kinds[item.kind];
        const pin = action(app,item.pinned ? t('Lepas sematan','Unpin') : t('Sematkan item','Pin item'),'view-pin',() => {
            item.pinned = !item.pinned;
            history.items.sort((a,b) => Number(b.pinned)-Number(a.pinned) || b.time-a.time);
            page = 0;
            show();
        },'calio-mini');
        pin.checked = item.pinned;
        const remove = action(app,t('Hapus item','Remove item'),'window-close',() => {
            history.items.splice(history.items.indexOf(item),1);
            show();
        },'calio-mini');
        const heading = box(false,'calio-tight',symbol(glyph,16),label(name,'calio-heading',true),pin,remove);
        let preview;
        if (item.preview)
            preview = new St.Widget({content:imageContent(item.preview),content_gravity:Clutter.ContentGravity.RESIZE_ASPECT,
                style_class:'calio-preview',x_expand:true});
        else {
            const content = label(item.text.slice(0,480),'calio-clip-text');
            content.clutter_text.line_wrap = true;
            content.clutter_text.line_wrap_mode = Pango.WrapMode.WORD_CHAR;
            content.y_align = Clutter.ActorAlign.START;
            preview = new St.Bin({child:content,style_class:'calio-preview',clip_to_allocation:true});
        }
        const time = new Date(item.time).toLocaleTimeString(locale,{hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).replaceAll('.',':');
        const foot = label(time+'   '+bytes(item.size),'calio-sub',true);
        const copy = () => {
            history.copy(item);
            if (!app.island.pinned) app.island.close();
            else {
                scope.after('copied',80,() => { message.text = t('Disalin','Copied'); });
                scope.after('restore',1600,show);
            }
        };
        const tile = box(true,'calio-clip',heading);
        if (item.preview) {
            const thumb = button(t('Pratinjau gambar','Preview image')+' '+time,() => enlarge(item,thumb,copy),preview,'calio-copy');
            thumb.style = 'padding:5px 5px 0;';
            tile.add_child(thumb);
        }
        const title = t('Salin kembali','Copy again')+' · '+name+' '+time;
        if (!item.preview) tile.add_child(button(title,copy,preview,'calio-copy'));
        const repeat = button(title,copy,foot,'calio-copy');
        repeat.x_expand = true;
        tile.add_child(box(false,'calio-tight',repeat,paste(item)));
        tile.x_expand = true;
        return tile;
    }

    function show() {
        if (selected) {
            changed = true;
            if (!history.items.includes(selected)) scope.back();
            return;
        }
        confirm.hide();
        stopConfirm.hide();
        main.checked = !files;
        file.checked = files;
        filters.visible = !files;
        filters.get_children().forEach((b,i) => { b.checked = choices[i] === kind; });
        const term = entry.text.trim().toLocaleLowerCase();
        const items = history.items.filter(item => (files ? item.kind === 'file' :
            item.kind !== 'file' && (kind === 'all' || item.kind === kind)) &&
            (!term || (item.text+' '+kinds[item.kind][0]).toLocaleLowerCase().includes(term)));
        const pages = Math.ceil(items.length/perPage);
        page = Math.max(0,Math.min(page,pages-1));
        pagination.visible = pages > 1;
        counter.text = (page+1)+' / '+pages;
        for (const [b,enabled] of [[back,page>0],[next,page+1<pages],[clear,history.items.some(i => !i.pinned)]]) {
            b.reactive = b.can_focus = enabled;
            b.opacity = enabled ? 255 : 95;
        }
        message.text = items.length+t(' item di RAM',items.length === 1 ? ' item in memory' : ' items in memory');
        row.destroy_all_children();
        row.layout_manager.homogeneous = !!items.length;
        if (items.length) {
            for (let i=0;i<perPage;i++) {
                const item = items[page*perPage+i];
                row.add_child(item ? card(item) : new St.Widget({x_expand:true}));
            }
        } else {
            const hint = term ? t('Coba kata lain','Try a different search') : files ? t('Salin berkas di Files','Copy a file in Files') :
                kind === 'all' ? t('Salin teks, tautan, atau gambar','Copy text, a link or an image') : t('Belum ada salinan jenis ini','Nothing copied in this category');
            const empty = box(true,'calio-empty',centered(symbol(files ? 'folder' : 'edit-paste',32)),centered(label(hint,'calio-sub')));
            empty.x_expand = true;
            row.add_child(empty);
        }
        redrawGlass(body);
    }
    return key => {
        if (key === 'init' || key === 'clipboard') show();
    };
}
