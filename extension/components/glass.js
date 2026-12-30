import Shell from 'gi://Shell';
import St from 'gi://St';
import Meta from 'gi://Meta';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {TransientSignalHolder} from 'resource:///org/gnome/shell/misc/signalTracker.js';
import {blue, clamp, rgb} from '../core/model.js';
import {paint, ink} from './drawing.js';

export function glass(app, actor, mode) {
    const preset = app.str('material');
    const solid = preset === 'Solid' || preset === 'Performance';
    const bias = preset === 'Crystal' ? -.14 : preset === 'Dark Glass' ? .17 : 0;
    const alpha = solid ? 1 : clamp(1-app.int('transparency')/100+bias, .36, .96);
    const base = rgb(blue.background).map(c => Math.round(c+(78-app.int('darkness'))*.45));
    const rgba = k => 'rgba(' + [...base,k.toFixed(2)].join(',') + ')';
    const radius = app.int('corner');
    const light = app.bool('decoration') && !app.low ? app.int('reflection')/100 : 0;
    if (mode === 'panel') {
        const opacity = solid ? 1 : Math.max(.12,alpha-.4);
        const original = actor.style ? actor.style.replace(/;?\s*$/, ';') : '';
        actor.style = original+'background-color:rgba(0,0,0,'+opacity.toFixed(2)+');border-width:0;box-shadow:none;height:28px;';
    } else if (mode === 'island') {
        actor.style = 'background-color:'+rgba(alpha)+';border-radius: 0 0 '+radius+'px '+radius+
            'px;border-width:0 0 1px 0;border-color:rgba(255,255,255,'+app.int('border')/100+');'+
            'box-shadow: inset 0 -2px 0 rgba(255,255,255,'+light+');';
    }
    syncBlur(app,actor,mode);
    return alpha;
}

export function syncBlur(app,actor,mode) {
    const radius = Math.round(app.int('blur')*app.island.scale*(app.bool('reduce-blur') ? .5 : 1));
    const effect = actor.get_effect('calio-blur');
    if (!app.bool(mode+'-blur') || app.low || app.str('material') === 'Solid' || !radius || !Shell.BlurEffect) {
        if (effect) actor.remove_effect(effect);
        return;
    }
    try {
        if (effect) {
            effect.radius = radius;
            effect.enabled = true;
            effect.queue_repaint();
        } else {
            actor.add_effect_with_name('calio-blur',
                new Shell.BlurEffect({mode:Shell.BlurMode.BACKGROUND,radius,brightness:1}));
        }
    } catch (e) { console.debug('Calio/blur',e.message); }
}

// A video frame may damage only a rectangle inside the blur sampling area.
export function watchBackdrop(island,scope) {
    const surface = island.content._calioGlass;
    if (!surface) return;
    const signals = new TransientSignalHolder(surface);
    scope.cleanup.push(() => signals.destroy());
    const repaint = actor => {
        if (!actor.mapped || !surface.mapped) return;
        const {x,y,width,height} = island.popup;
        if (actor.x < x+width && actor.x+actor.width > x && actor.y < y+height && actor.y+actor.height > y)
            surface.queue_redraw();
    };
    const watch = actor => {
        if (actor instanceof Meta.WindowActor) actor.connectObject('damaged',repaint,signals);
    };
    global.get_window_actors().forEach(watch);
    scope.on(global.window_group,'child-added',(_group,actor) => watch(actor));
}

export function musicGlass(island,cover,karaoke = false) {
    let style = island.glassStyle;
    if (cover) {
        // Keep artwork readable while preserving the difference between glass presets.
        const alpha = .6 + .4*island.glassAlpha;
        const level = Math.max(130,...cover);
        const base = rgb(blue.background);
        const tone = strength => 'rgba('+cover.map((c,i) => Math.round(base[i]+strength*c/level)).join(',')+','+alpha+')';
        style += 'background-gradient-direction:vertical;background-gradient-start:'+tone(0)+
            ';background-gradient-end:'+tone(karaoke ? 78 : 64)+';';
    }
    if (island.surface.style !== style) island.surface.style = style;
}

export function shoulder(right, alpha, color = blue.background) {
    return paint(14,16,(c,w,h) => {
        if (right) { c.translate(w,0); c.scale(-1,1); }
        ink(c,color,alpha);
        c.moveTo(0,0); c.lineTo(w,0); c.lineTo(w,h);
        c.curveTo(w,h*.35,w*.65,0,0,0); c.fill();
    });
}

export function panelGlass(app, scope) {
    if (app.bool('panel')) {
        const panel = Main.panel;
        const original = panel.style;
        glass(app,panel,'panel');
        const applied = panel.style;
        panel.add_style_class_name('calio-panel');
        scope.cleanup.push(() => {
            panel.remove_style_class_name('calio-panel');
            if (panel.style === applied) panel.style = original;
            else if (panel.style) panel.style = panel.style.replace(applied,original ?? '');
            panel.remove_effect_by_name('calio-blur');
        });
    }
    if (app.bool('desktop-blur') && !app.low) {
        const bg = new St.Widget({visible: false});
        const m = Main.layoutManager.primaryMonitor;
        bg.set_position(m.x,m.y);
        bg.set_size(m.width,m.height);
        Main.layoutManager.addChrome(bg,{});
        Main.uiGroup.set_child_below_sibling(bg,Main.layoutManager.panelBox);
        glass(app,bg,'desktop');
        scope.desktop = bg;
        scope.cleanup.push(() => bg.destroy());
    }
}
