import St from 'gi://St';
import Gio from 'gi://Gio';
import Clutter from 'gi://Clutter';
import Pango from 'gi://Pango';

export const center = Clutter.ActorAlign.CENTER;
export function box(vertical = false, style = 'calio-row', ...children) {
    const b = new St.BoxLayout({orientation: vertical ? Clutter.Orientation.VERTICAL : Clutter.Orientation.HORIZONTAL,
        style_class: style});
    for (const c of children) if (c) b.add_child(c);
    return b;
}
export function label(text = '', style = '', expand = false) {
    const l = new St.Label({text, style_class: style, x_expand: expand, y_align: center});
    l.clutter_text.ellipsize = Pango.EllipsizeMode.END;
    return l;
}
export function button(title, fn, child = null, style = 'calio-button') {
    const b = new St.Button({style_class: style, can_focus: true, accessible_name: title,
        child: child ?? label(title), y_align: center});
    b.connect('clicked', fn);
    b.connect('style-changed',() => redrawGlass(b));
    return b;
}
// A partial redraw can feed already tinted pixels back into BACKGROUND blur.
function glassBehind(actor) {
    for (let a = actor; a?.mapped; a = a.get_parent())
        if (a._calioGlass) return a._calioGlass;
    return null;
}
export function redrawGlass(actor) {
    glassBehind(actor)?.queue_redraw();
}
export function icon(app, name, size = 18) {
    return new St.Icon({gicon: new Gio.FileIcon({file: app.dir.resolve_relative_path('assets/icons/' + name + '.svg')}),
        icon_size: size, y_align: center});
}
export function symbol(name, size = 18) {
    return new St.Icon({icon_name:name+'-symbolic',icon_size:size,y_align:center});
}
export function action(app,title,name,fn,style = 'calio-action') {
    const b = button(title,fn,symbol(name),style);
    app.island.tooltip(b);
    return b;
}
export function columns(body,wide,left,right) {
    if (wide) {
        const row = box(false,'calio-columns',left,right);
        row.layout_manager.homogeneous = true;
        left.x_expand = right.x_expand = true;
        left.y_align = right.y_align = center;
        body.add_child(row);
    } else {
        body.add_child(left);
        body.add_child(right);
    }
}
export function stack(...children) {
    const group = new St.Widget({layout_manager: new Clutter.BinLayout()});
    children.forEach(c => group.add_child(c));
    return group;
}
export function centered(actor) {
    actor.x_align = actor.y_align = center;
    return actor;
}
export function move(app, actor, duration, props) {
    actor.ease({...props, duration: app.motion ? Math.round(duration * 100 / app.int('speed')) : 0,
        mode: Clutter.AnimationMode.EASE_OUT_CUBIC});
    const surface = glassBehind(actor);
    if (!surface) return;
    surface.queue_redraw();
    // All properties in this ease share a timeline. Cover the frames after style-changed too.
    for (const key of Object.keys(props)) {
        const transition = actor.get_transition(key.replaceAll('_','-'));
        if (transition) {
            transition.connectObject('new-frame',() => surface.queue_redraw(),
                'stopped',t => t.disconnectObject(surface),surface);
            break;
        }
    }
}
