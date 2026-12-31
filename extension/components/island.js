import St from 'gi://St';
import Clutter from 'gi://Clutter';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Scope, monotonic} from '../core/scope.js';
import {blue, Alerts, tabs, ordered, duration} from '../core/model.js';
import {box, label, button, icon, symbol, stack, move, center} from './ui.js';
import {mascot, picture} from './drawing.js';
import {glass, panelGlass, shoulder, syncBlur, watchBackdrop} from './glass.js';
import {home} from '../widgets/home.js';
import {system, network, battery} from '../widgets/status.js';
import {calendar, focus, notifications, settings} from '../widgets/tools.js';
import {music} from '../widgets/music.js';
import {clipboard} from '../widgets/clipboard.js';

const views = {home,system,network,battery,calendar,focus,clipboard,notifications,settings,music};
const start = Clutter.ActorAlign.START;
export class Island extends Scope {
    opened = false;
    pinned = false;
    alerts = new Alerts();
    constructor(app) {
        super();
        this.app = app;
        this.scale = St.ThemeContext.get_for_stage(global.stage).scale_factor;
        this.tabs = ordered(app.settings.get_strv('tabs'),app.settings.get_strv('hidden'));
        this.names = k => app.lang.t(...tabs[k]);
        this.dateMenu = Main.panel.statusArea.dateMenu;
    }

    mount() {
        const monitor = Main.layoutManager.primaryMonitor;
        const screenWidth = Math.floor(monitor.width / this.scale);
        this.width = Math.min(this.app.int('width'), screenWidth - 32);
        this.wide = this.width >= 760;

        if (Main.layoutManager._startingUp)
            this.on(Main.layoutManager, 'startup-complete', () => panelGlass(this.app, this));
        else
            panelGlass(this.app, this);

        this.mountPanel(screenWidth);
        const header = this.createHeader();
        this.mountPopup(header, monitor);
        this.watchPanel(monitor);
    }

    mountPanel(screenWidth) {
        const native = this.dateMenu._clockDisplay;
        const wasVisible = native.visible;
        const dateContainer = this.dateMenu.container;
        const dateParent = dateContainer.get_parent();
        const dateIndex = dateParent.get_children().indexOf(dateContainer);
        this.date = label('', 'calio-date');
        this.time = label('', 'calio-time');
        this.time.clutter_text.set_line_alignment(1);
        const clock = box(false,'calio-panel-clock',this.date,this.time);
        native.get_parent().insert_child_above(clock,native);
        native.hide();
        dateParent.remove_child(dateContainer);
        Main.panel._rightBox.add_child(dateContainer);

        this.trigger = this.createTrigger(screenWidth);
        Main.panel._centerBox.insert_child_at_index(this.trigger,dateIndex);
        this.cleanup.push(() => {
            dateContainer.get_parent()?.remove_child(dateContainer);
            dateParent.insert_child_at_index(dateContainer,dateIndex);
            clock.destroy();
            native.visible = wasVisible;
            this.trigger.destroy();
        });
        this.on(this.equalizer,'notify::mapped',() => this.animateBars());
        this.update('media');
    }

    createTrigger(screenWidth) {
        const {app} = this;
        const notchWidth = Math.min(256, Math.max(120, screenWidth - 640));
        const sideWidth = Math.floor((notchWidth-36)/2);
        this.cover = new St.Icon({gicon:icon(app,'music').gicon,icon_size:18,y_align:center,
            style_class:'calio-notch-cover'});
        this.trackTitle = label('','calio-notch-title',true);
        const track = box(false,'calio-tight',this.cover,this.trackTitle);
        track.style = 'width:'+sideWidth+'px;';
        track.clip_to_allocation = true;
        this.equalizer = picture('equalizer',18,() => app.media.info?.playing ? (app.motion ? monotonic()*4 : 1) : 0,app.accent);
        this.equalizer.style = 'width:'+Math.min(80,sideWidth)+'px;height:18px;';
        this.equalizer.x_align = Clutter.ActorAlign.END;
        const meter = box(false,'',this.equalizer);
        meter.style = 'width:'+sideWidth+'px;';
        this.equalizer.x_expand = true;
        const railContent = box(false,'',track,new St.Widget({width:36}),meter);
        const face = mascot(app,this,24);
        face.x_align = face.y_align = center;
        const strip = stack(railContent,face);
        strip.style_class = 'calio-strip';
        strip.style = 'width:'+notchWidth+'px;';
        const wings = [shoulder(false,1,'000000'),shoulder(true,1,'000000')];
        wings.forEach(w => { w.y_align = start; });
        const trigger = button('Calio',() => {
            if (app.bool('pin-click')) this.togglePin();
            else if (this.opened) this.close();
            else this.open();
        },box(false,'',wings[0],strip,wings[1]),'calio-trigger');
        trigger.y_align = Clutter.ActorAlign.FILL;
        trigger.track_hover = true;
        return trigger;
    }

    createHeader() {
        const {app, width} = this;
        const {t} = app.lang;
        this.pin = button(t('Sematkan','Pin'),() => this.togglePin(),icon(app,'pin',17),'calio-nav');
        const mini = button('Calio',() => this.togglePin(),mascot(app,this,26,'header'),'calio-nav');
        mini.visible = app.bool('mascot');
        this.stamp = label('','calio-stamp');
        this.stamp.visible = this.wide;
        const available = width - (mini.visible ? 102 : 66) - (this.wide ? 196 : 0);
        this.step = Math.min(this.wide ? 44 : 39, Math.floor(available/this.tabs.length));
        this.overflow = this.step < 31;
        const count = this.overflow ? Math.max(1,Math.floor(available/33)-1) : this.tabs.length;
        if (this.overflow) this.step = 33;
        const nav = box(false,'');
        this.buttons = [];
        const header = box(false,'calio-header',mini,this.stamp);
        const indicator = this.marker = new St.Widget({x_expand:true,x_align:start, y_align:center,
            style:'width:'+(this.step-2)+'px;height:36px;border-radius:16px;background-color:'+blue.active+';'});
        const rail = stack(indicator,nav);
        rail.x_expand = true;
        rail.x_align = center;
        this.tip = label('','calio-tip');
        this.tip.hide();
        this.tooltip(this.pin);
        this.tooltip(mini);
        for (const k of this.tabs.slice(0,count)) {
            const b = button(this.names(k),() => this.select(k),icon(app,k,this.wide ? 21 : 18),'calio-nav');
            b.style = 'width:'+this.step+'px;';
            this.buttons.push(b);
            this.tooltip(b,this.names(k));
            nav.add_child(b);
        }
        this.more = box(true,'calio-row');
        this.more.hide();
        if (this.overflow) {
            const more = button(t('Tab lain','More tabs'),() => { this.more.visible = !this.more.visible; },symbol('view-more-horizontal'),'calio-nav');
            this.tooltip(more);
            more.style = 'width:'+this.step+'px;';
            nav.add_child(more);
            for (const k of this.tabs.slice(count))
                this.more.add_child(button(this.names(k),() => this.select(k)));
        }
        header.add_child(rail);
        header.add_child(this.pin);
        return header;
    }

    mountPopup(header, monitor) {
        const {app, width, scale} = this;
        const centerX = monitor.x + monitor.width / 2;
        this.body = box(true,'calio-body');
        this.scroll = new St.ScrollView({overlay_scrollbars:true,track_hover:true, child:this.body,
            hscrollbar_policy:St.PolicyType.NEVER, vscrollbar_policy:St.PolicyType.AUTOMATIC});
        const fit = () => {
            const menu = this.more.visible ? this.more.get_preferred_height(width * scale)[1] : 0;
            this.scroll.style = 'max-height:'+Math.max(100,Math.floor((monitor.height - menu) / scale)-90)+'px;';
        };
        this.more.connect('notify::visible',fit);
        fit();
        this.content = box(true,'calio-island',header,this.more,this.scroll);
        this.surface = new St.Widget({x_expand:true,y_expand:true});
        const alpha = glass(app,this.surface,'island');
        this.glassStyle = this.surface.style;
        this.glassAlpha = alpha;
        const left = shoulder(false,alpha), right = shoulder(true,alpha);
        left.y_align = right.y_align = start;
        this.popup = box(false,'',left,stack(this.surface,this.content),right);
        this.popup.set_pivot_point(.5,0);
        this.resize(width);
        this.popup.set({reactive:true,track_hover:true,visible:false,opacity:0,scale_x:.52,scale_y:.22});
        this.toast = box(false,'calio-toast');
        this.toast.set_position(Math.round(centerX - 160 * scale),monitor.y);
        this.toast.hide();
        for (const actor of [this.popup,this.toast,this.tip]) {
            Main.layoutManager.addTopChrome(actor,{affectsStruts:false});
            this.cleanup.push(() => actor.destroy());
        }
    }

    watchPanel(monitor) {
        const {app} = this;
        const refresh = () => this.content._calioGlass?.queue_redraw();
        this.on(this.tip,'notify::visible',refresh);
        this.on(this.scroll.vadjustment,'notify::value',refresh);
        this.on(this.body,'notify::allocation',refresh);
        for (const a of [this.popup,this.trigger]) {
            this.on(a, 'notify::hover',() => this.hover());
        }
        this.on(this.trigger,'scroll-event',(_actor,event) => this.wheel(event));
        this.on(this.trigger,'key-press-event',(_a,e) => {
            if (![Clutter.KEY_Down,Clutter.KEY_Return,Clutter.KEY_space].includes(e.get_key_symbol()))
                return Clutter.EVENT_PROPAGATE;
            this.open(true);
            (this.buttons[this.tabs.indexOf(this.tab)] ?? this.pin).grab_key_focus();
            return Clutter.EVENT_STOP;
        });
        this.on(Main.overview,'showing',() => this.close(true));
        this.on(Main.panel,'notify::mapped',() => {
            if (!Main.panel.mapped && app.bool('fullscreen')) this.close(true);
        });
        this.on(this.dateMenu.menu,'open-state-changed',(_m,opened) => { if (opened) this.close(true); });
        this.on(global.display,'in-fullscreen-changed',() => {
            if (app.bool('fullscreen') && monitor.inFullscreen) this.close(true);
        });
    }

    resize(width = this.app.int('width')) {
        const monitor = Main.layoutManager.primaryMonitor;
        if (!monitor) return;
        width = Math.min(width,Math.floor(monitor.width/this.scale)-32);
        this.content.style = 'width:'+width+'px;';
        this.popup.set_position(Math.round(monitor.x+monitor.width/2-(width+28)*this.scale/2),monitor.y);
        this.scroll.remove_transition('height');
        this.scroll.height = -1;
        return width;
    }

    tooltip(b,text) {
        b.track_hover = true;
        b.connect('destroy',() => {
            if (this.tipOwner === b) {
                this.stop('tip');
                this.tipOwner = null;
                if (!this.dead) this.tip.hide();
            }
        });
        b.connect('notify::hover',() => {
            if (this.dead) return;
            this.stop('tip');
            this.tip.hide();
            this.tipOwner = b.hover ? b : null;
            if (b.child && (!text || b.has_style_class_name?.('calio-nav'))) move(this.app,b.child,200,{scale_x:b.hover ? 1.1 : 1, scale_y:b.hover ? 1.1 : 1});
            if (b.hover) this.after('tip',400,() => {
                const [x,y] = b.get_transformed_position();
                this.tip.text = text ?? b.accessible_name;
                this.tip.show();
                this.tip.set_position(Math.round(x + (b.width - this.tip.get_preferred_width(-1)[1])/2),y+b.height+4);
            });
        });
    }
    clock(now) {
        const d = new Date(now);
        const {locale} = this.app.lang;
        this.date.text = d.toLocaleDateString(locale,{weekday:'short',month:'short',day:'numeric'});
        this.stamp.text = this.date.text+'   '+d.toLocaleTimeString(locale,{hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).replaceAll('.',':');
        const timer = this.app.timer;
        this.time.text = timer.deadline !== null ? duration(Math.ceil(timer.remaining(now)/1000)) :
            d.toLocaleTimeString(locale,{hourCycle:'h23',hour:'2-digit',minute:'2-digit',
                second:this.app.bool('seconds') ? '2-digit' : undefined}).replaceAll('.',':');
        this.trigger.accessible_name = 'Calio '+this.date.text+' '+this.time.text;
    }
    hover() {
        this.stop('hover');
        if (this.trigger.hover || this.popup.hover) {
            if (!this.opened && !this.blocked && this.trigger.hover)
                this.after('hover',this.app.int('hover'),() => this.open());
        } else {
            this.blocked = false;
            if (!this.pinned && this.opened)
                this.after('hover',this.app.int('collapse'),() => this.close());
        }
    }
    togglePin() {
        if (!this.opened) this.open(true);
        else {
            this.pinned = !this.pinned;
            this.syncPin();
            this.hover();
        }
    }
    syncPin() {
        this.pin.style = this.pinned ? 'background-color:'+blue.active+';' : '';
        const {t} = this.app.lang;
        this.pin.accessible_name = this.pinned ? t('Lepas sematan','Unpin') : t('Sematkan','Pin');
    }
    open(pin = false, tab = null, restoring = false) {
        if (this.dead || (this.app.bool('fullscreen') && Main.layoutManager.primaryMonitor.inFullscreen) || this.dateMenu.menu.isOpen || Main.sessionMode.isLocked || Main.sessionMode.isGreeter) return;
        this.stop('hover');
        this.stop('alert');
        this.toast.remove_all_transitions();
        this.toast.hide();
        if (!this.opened) this.pasteTarget = global.display.focus_window;
        this.opened = true;
        this.pinned = pin;
        this.syncPin();
        if (this.desktop) this.desktop.show();
        this.popup.show();
        syncBlur(this.app,this.surface,'island');
        this.content._calioGlass = this.surface.get_effect('calio-blur') ? this.surface : null;
        this.popup.reactive = true;
        this.surface.reactive = true;
        this.trigger.opacity = 0;
        this.stop('notch-bars');
        const key = this.app.str('start');
        this.select(tab ?? (key === 'last' ? this.app.str('last') : key));
        move(this.app,this.popup,restoring ? 0 : 260,{opacity:255,scale_x:1,scale_y:1,
            onComplete:() => { if (!this.dead) this.content._calioGlass?.queue_redraw(); }});
        if (!this.capture) {
            this.capture = new Scope();
            watchBackdrop(this,this.capture);
            this.capture.on(global.stage,'captured-event',(_stage,e) => this.event(e));
        }
    }
    wheel(event) {
        if (!this.app.bool('scroll')) return Clutter.EVENT_PROPAGATE;
        const dir = event.get_scroll_direction();
        const step = dir === Clutter.ScrollDirection.SMOOTH ? Math.sign(event.get_scroll_delta()[1]) :
            [Clutter.ScrollDirection.UP,Clutter.ScrollDirection.LEFT].includes(dir) ? -1 : 1;
        if (!this.sources.has('wheel') && step) {
            if (!this.opened) this.open();
            this.cycle(step);
            this.after('wheel',170,() => {});
        }
        return Clutter.EVENT_STOP;
    }
    event(e) {
        if (e.type() === Clutter.EventType.SCROLL && this.popup.hover) {
            const [x,y] = e.get_coords();
            let actor = global.stage.get_actor_at_pos(Clutter.PickMode.REACTIVE,x,y);
            while (actor && this.popup.contains(actor)) {
                if (actor instanceof St.ScrollView && actor.vadjustment.upper > actor.vadjustment.page_size+1)
                    return Clutter.EVENT_PROPAGATE;
                actor = actor.get_parent();
            }
            return this.wheel(e);
        }
        if (e.type() === Clutter.EventType.BUTTON_PRESS || e.type() === Clutter.EventType.TOUCH_BEGIN) {
            const [x,y] = e.get_coords();
            const src = global.stage.get_actor_at_pos(Clutter.PickMode.REACTIVE,x,y);
            if (!src || (!this.popup.contains(src) && !this.trigger.contains(src))) this.close();
        } else if (e.type() === Clutter.EventType.KEY_PRESS) {
            const key = e.get_key_symbol();
            if (key === Clutter.KEY_Escape) {
                if (this.page?.back) this.page.back();
                else this.close();
                return Clutter.EVENT_STOP;
            }
            const focus = global.stage.get_key_focus();
            if (focus && this.popup.contains(focus)) {
                if ([Clutter.KEY_Right,Clutter.KEY_Left].includes(key) && !focus.has_style_class_name?.('slider') && !focus.editable) {
                    this.cycle(key === Clutter.KEY_Right ? 1 : -1);
                    (this.buttons[this.tabs.indexOf(this.tab)] ?? this.pin).grab_key_focus();
                    return Clutter.EVENT_STOP;
                }
                if (key === Clutter.KEY_Tab) {
                    const back = e.get_state() & Clutter.ModifierType.SHIFT_MASK;
                    this.popup.navigate_focus(focus,back ? St.DirectionType.TAB_BACKWARD : St.DirectionType.TAB_FORWARD,true);
                    return Clutter.EVENT_STOP;
                }
            }
        }
        return Clutter.EVENT_PROPAGATE;
    }
    close(immediate = false) {
        this.stop('hover');
        this.stop('tip');
        this.tip?.hide();
        this.toast?.hide();
        if (!this.opened) return;
        this.capture?.destroy();
        this.capture = null;
        this.pasteTarget = null;
        this.opened = this.pinned = false;
        this.blocked = this.trigger.hover;
        this.trigger.opacity = 255;
        this.animateBars();
        this.popup.reactive = false;
        this.surface.reactive = false;
        if (this.desktop) this.desktop.hide();
        this.page?.destroy();
        if (['notifications','clipboard'].includes(this.tab)) this.body.destroy_all_children();
        this.page = this.render = null;
        this.app.monitor.schedule();
        move(this.app,this.popup,immediate ? 0 : 240,{scale_x:.52,scale_y:.22,opacity:0,onComplete:() => {
            if (this.opened || this.dead) return;
            this.popup.hide();
            this.body.destroy_all_children();
            this.showNext();
        }});
    }
    cycle(delta) {
        this.select(this.tabs[(this.tabs.indexOf(this.tab)+delta+this.tabs.length)%this.tabs.length]);
    }
    select(key) {
        if (!this.opened) return;
        this.more.hide();
        if (!this.tabs.includes(key)) key = this.tabs[0];
        const wasVisible = !!this.page && this.scroll.mapped;
        const oldHeight = this.scroll.height;
        this.page?.destroy();
        this.body.destroy_all_children();
        const index = this.tabs.indexOf(key);
        this.tab = key;
        // Hover should not reveal copied data unless Clipboard is the chosen start tab.
        if (key !== 'clipboard' && this.app.str('start') === 'last' && this.app.str('last') !== key)
            this.app.settings.set_string('last',key);
        this.buttons.forEach((b,i) => {
            b.child.opacity = i === index ? 255 : 178;
            b.accessible_name = this.names(this.tabs[i])+(i === index ? this.app.lang.t(', aktif',', active') : '');
        });
        move(this.app,this.marker,210,{translation_x:Math.min(index,this.buttons.length)*this.step*this.scale});
        this.scroll.vadjustment.value = 0;
        this.page = new Scope();
        this.render = null;
        try {
            this.render = views[key](this.app,this.body,this.page);
            this.update('init');
        } catch (e) {
            console.error('Calio/widget '+key,e);
            this.body.add_child(label(this.app.lang.t('Belum tersedia','Unavailable')));
        }
        this.app.monitor.schedule();
        this.scroll.remove_transition('height');
        this.scroll.height = -1;
        if (wasVisible && oldHeight > 0 && this.app.motion) {
            const target = this.scroll.get_preferred_height(this.content.width)[1];
            this.scroll.height = oldHeight;
            move(this.app,this.scroll,220,{height:target,onComplete:() => { this.scroll.height = -1; }});
        }
        this.body.opacity = 100;
        this.body.translation_y = -4;
        move(this.app,this.body,220,{opacity:255,translation_y:0});
    }
    animateBars() {
        this.stop('notch-bars');
        this.equalizer.queue_repaint();
        if (!this.opened && this.app.motion && this.app.media.info?.playing && this.equalizer.mapped)
            this.after('notch-bars',this.app.low ? 160 : 80,() => this.animateBars());
    }
    update(key) {
        if (key === 'media' || key === 'art') {
            const media = this.app.media;
            if (key === 'media') media.loadArt(media.info?.art);
            this.cover.gicon = media.art ?? icon(this.app,'music').gicon;
            this.cover.opacity = media.info ? 255 : 110;
            this.equalizer.opacity = media.info?.playing ? 255 : 75;
            this.trackTitle.text = media.info ? media.info.title || this.app.lang.t('Tanpa judul','Untitled') : '';
            this.trigger.accessible_name = media.info ? 'Calio · '+this.trackTitle.text : 'Calio';
            this.animateBars();
        }
        if (this.opened && !this.page?.dead) {
            this.render?.(key);
            this.content._calioGlass?.queue_redraw();
        }
    }
    notice(iconKey,text,priority,reason = iconKey) {
        if (this.dead || (reason !== 'paste' && !this.app.bool('alerts')) || Main.sessionMode.isLocked || Main.overview.visible) return;
        this.alerts.push(reason,{iconKey,text},priority,Date.now());
        this.showNext();
    }
    showNext() {
        if (this.dead || this.opened || this.toast.visible || Main.sessionMode.isLocked || (this.app.bool('fullscreen') && Main.layoutManager.primaryMonitor.inFullscreen)) return;
        const entry = this.alerts.take(Date.now());
        if (!entry) return;
        this.toast.destroy_all_children();
        this.toast.add_child(icon(this.app,entry.text.iconKey));
        this.toast.add_child(label(entry.text.text,'calio-sub',true));
        this.toast.opacity = 0;
        this.toast.translation_y = -12;
        this.toast.show();
        move(this.app,this.toast,200,{translation_y:0,opacity:255});
        this.after('alert',2800,() => move(this.app,this.toast,200,{opacity:0,onComplete:() => {
            if (!this.dead) { this.toast.hide(); this.showNext(); }
        }}));
    }
    destroy() {
        // Buttons can emit style-changed as their sibling blur surface is destroyed.
        if (this.content) this.content._calioGlass = null;
        this.capture?.destroy();
        this.page?.destroy();
        super.destroy();
    }
}
