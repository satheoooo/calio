import Cairo from 'cairo';
import St from 'gi://St';
import {blue,clamp,palette} from '../core/model.js';
import {center, move, redrawGlass} from './ui.js';

const TAU = Math.PI * 2;
export function ink(c, hex, alpha = 1) {
    const rgb = hex.match(/[0-9a-f]{2}/gi).map(x => parseInt(x, 16) / 255);
    c.setSourceRGBA(...rgb, alpha);
}
export function round(c, x, y, w, h, r) {
    r = Math.min(w/2, h/2, r);
    c.newSubPath();
    c.arc(x+w-r, y+r, r, -TAU/4, 0);
    c.arc(x+w-r, y+h-r, r, 0, TAU/4);
    c.arc(x+r, y+h-r, r, TAU/4, TAU/2);
    c.arc(x+r, y+r, r, TAU/2, TAU*.75);
    c.closePath();
}
export function line(c, ...points) {
    c.moveTo(points[0], points[1]);
    for (let i=2; i<points.length; i+=2) c.lineTo(points[i], points[i+1]);
    c.stroke();
}
export function paint(w, h, draw) {
    const a = new St.DrawingArea({style: (w ? 'width:' + w + 'px;' : '') + 'height:' + h + 'px;',
        x_expand: !w, y_align: center});
    a.connect('repaint', actor => {
        const c = actor.get_context();
        try {
            const [width,height] = actor.get_surface_size();
            if (width < 1 || height < 1) return;
            c.setLineCap(Cairo.LineCap.ROUND);
            c.setLineJoin(Cairo.LineJoin.ROUND);
            draw(c, width, height);
        } finally { c.$dispose(); }
    });
    return a;
}

export function graph(series, colors, fixed = 0) {
    return paint(0, 44, (c,w,h) => {
        const lines = series();
        const max = fixed || Math.max(1, ...lines.flat());
        for (const y of [h/2,h-1]) {
            ink(c,'ffffff',0.09);
            c.setLineWidth(1);
            line(c,0,y,w,y);
        }
        lines.forEach((values,n) => {
            if (!values.length) return;
            const step = w / Math.max(4, values.length - 1);
            const pos = v => h-3-clamp(v/max)*(h-6);
            let x = w - (values.length-1)*step, y = pos(values[0]);
            c.moveTo(x,y);
            for (const v of values.slice(1)) {
                const next = pos(v);
                c.curveTo(x+step/2,y,x+step/2,next,x+step,next);
                x += step;
                y = next;
            }
            const rgb = colors[n].match(/[0-9a-f]{2}/gi).map(s => parseInt(s,16)/255);
            c.setSourceRGB(...rgb);
            c.setLineWidth(2);
            c.strokePreserve();
            c.lineTo(w,h);
            c.lineTo(w-(values.length-1)*step,h);
            const gradient = new Cairo.LinearGradient(0,0,0,h);
            gradient.addColorStopRGBA(0,...rgb,.3);
            gradient.addColorStopRGBA(1,...rgb,0);
            c.setSource(gradient);
            c.fill();
            c.arc(x-2,y,2,0,TAU);
            c.setSourceRGB(...rgb);
            c.fill();
        });
    });
}

export function picture(kind, size, value = () => 0, accent = blue.primary) {
    return paint(size,size,(c,w,h) => {
        c.scale(w/100,h/100);
        const v = value();
        c.setLineWidth(5);
        ink(c,accent);
        switch (kind) {
        case 'ring':
            ink(c,'ffffff',.12);
            c.arc(50,50,46,0,TAU); c.stroke();
            ink(c,accent);
            c.arc(50,50,46,-TAU/4,TAU*(v-.25)); c.stroke();
            break;
        case 'battery':
            ink(c,'ffffff',.65);
            round(c,5,23,81,54,13); c.stroke();
            line(c,94,43,94,57);
            if (v?.pct > 0) {
                ink(c,v.low ? palette.warning : palette.mint);
                round(c,11,29,69*v.pct/100,42,8); c.fill();
            }
            if (v?.charging) {
                ink(c,blue.background); c.setLineWidth(12); line(c,52,30,37,52,55,52,42,70);
                ink(c,'FFFFFF'); c.setLineWidth(7); line(c,52,30,37,52,55,52,42,70);
            } else if (v?.saving) {
                ink(c,blue.background); c.moveTo(35,59); c.curveTo(22,36,60,45,62,34);
                c.curveTo(66,64,36,70,35,59); c.fill();
            } else if (v?.full) {
                ink(c,palette.mint); line(c,78,3,78,19); line(c,70,11,86,11);
            }
            break;
        case 'cloud':
            ink(c,blue.hover);
            c.moveTo(31,74); c.curveTo(3,72,3,40,22,39); c.curveTo(30,8,74,9,78,42);
            c.curveTo(100,44,96,75,75,74); c.closePath(); c.stroke();
            ink(c,blue.primary); line(c,19,14,83,87);
            break;
        case 'cpu':
            for (const i of [32,50,68]) {
                line(c,i,10,i,21); line(c,i,80,i,90); line(c,10,i,21,i); line(c,80,i,90,i);
            }
            round(c,21,21,58,58,12); c.stroke(); round(c,34,34,32,32,7); c.fill();
            break;
        case 'ram':
            ink(c,palette.lavender);
            round(c,5,26,90,45,8); c.stroke();
            for (const x of [16,36,56,76]) { round(c,x,36,10,22,3); c.fill(); line(c,x,71,x,79); }
            break;
        case 'disk':
            ink(c,palette.mint); round(c,17,10,66,80,12); c.stroke();
            round(c,25,19,50,43,8); c.fill(); line(c,33,75,48,75);
            break;
        case 'temp':
            ink(c,v.hot ? palette.hot : palette.peach); round(c,38,7,24,69,12); c.stroke();
            c.arc(50,72,18,0,TAU); c.fill(); line(c,50,70,50,65-48*clamp(v.temp/100));
            break;
        case 'vinyl':
            ink(c,blue.background); c.arc(50,50,49,0,TAU); c.fill();
            for (let r=26;r<49;r+=5) {
                ink(c,'ffffff',.15); c.setLineWidth(1); c.arc(50,50,r,0,TAU); c.stroke();
                ink(c,'ffffff',.35); c.arc(50,50,r,1.3,1.95); c.stroke();
            }
            ink(c,blue.hover); c.arc(50,50,19,0,TAU); c.fill();
            ink(c,'22212A'); c.arc(50,50,5,0,TAU); c.fill();
            break;
        case 'bell':
            ink(c,blue.hover); c.moveTo(14,70); c.curveTo(33,57,7,17,48,17);
            c.curveTo(83,19,62,55,80,70); c.closePath(); c.fill();
            line(c,42,81,51,81);
            ink(c,blue.hover); c.arc(80,20,15,-.6,4.2); c.arcNegative(87,13,13,3.4,.9); c.fill();
            break;
        case 'down': case 'up':
            if (kind === 'up') { c.translate(100,100); c.rotate(Math.PI); ink(c,palette.peach); }
            c.setLineWidth(10); line(c,50,15,50,82); line(c,19,52,50,83,81,52); break;
        case 'equalizer': {
            const count = Math.max(5,Math.round(w/h*5));
            const spacing = 100/count;
            for (let i=0;i<count;i++) {
                const level = v ? 49 + 25*Math.sin(i*1.7+v*1.9) + 17*Math.sin(i*.63-v*2.6) : 12;
                c.setLineWidth(spacing*.45);
                line(c,(i+.5)*spacing,50-level/2,(i+.5)*spacing,50+level/2);
            }
            break;
        }
        }
    });
}

export function mascot(app, scope, size, role = 'idle') {
    const accent = app.accent;
    const gaze = {x:0,y:0};
    let closed = false, face = '', phase = 0;
    const head = paint(size,size,(c,w,h) => {
        c.scale(w/120,h/120);
        c.translate(10,9);
        ink(c,'ffffff');
        c.moveTo(4,55);
        c.curveTo(1,34,2,0,17,0);
        c.curveTo(28,0,33,15,36,24);
        c.curveTo(45,22,55,22,64,24);
        c.curveTo(67,15,72,0,83,0);
        c.curveTo(98,0,99,34,96,55);
        c.curveTo(112,96,78,104,50,104);
        c.curveTo(22,104,-12,96,4,55);
        c.fill();
        c.setLineWidth(6);
        if (face === 'sleeping') {
            ink(c,palette.lavender); line(c,94,5,108,5,94,21,108,21);
        } else if (face === 'listening') {
            ink(c,accent); line(c,94,29,94,3,108,0);
            c.arc(89,28,7,0,TAU); c.fill();
        } else if (face === 'charging') {
            ink(c,palette.mint); line(c,101,3,89,20,104,20,92,37);
        } else if (face === 'worried') {
            ink(c,blue.hover); c.moveTo(96,20); c.curveTo(88,37,82,49,96,49);
            c.curveTo(110,49,104,37,96,20); c.fill();
        } else if (face === 'hot') {
            ink(c,palette.hot); c.setLineWidth(4);
            for (const x of [43,56]) {
                c.moveTo(x,17); c.curveTo(x-9,6,x+10,8,x,phase-5); c.stroke();
            }
        } else if (role === 'home') {
            const hour = new Date().getHours();
            if (hour >= 5 && hour < 11) {
                ink(c,palette.gold);
                c.arc(102,8,7,0,TAU); c.fill(); c.setLineWidth(2);
                for (let j=0;j<8;j++) { c.save(); c.translate(102,8); c.rotate(j*TAU/8); line(c,9,0,12,0); c.restore(); }
            } else if (hour >= 17 || hour < 5) {
                ink(c,palette.lavender);
                c.arc(100,9,12,-.8,4); c.arcNegative(105,4,10,3.4,1); c.fill();
                if (hour >= 21 || hour < 5) { c.setLineWidth(3); line(c,46,1,46,13); line(c,40,7,52,7); }
            }
        }
        c.translate(gaze.x,gaze.y);
        ink(c,'1B1B28');
        for (const x of [34,66]) {
            c.save(); c.translate(x,64);
            if (face === 'worried') c.rotate(x < 50 ? -.28 : .28);
            if (closed || face === 'sleeping') {
                c.setLineWidth(5); line(c,-7,1,7,1);
            } else if (['charging','happy'].includes(face)) {
                c.moveTo(-8,3); c.curveTo(-7,-9,7,-9,8,3); c.stroke();
            } else {
                const [ew,eh] = ({sleepy:[12,12],hot:[13,10],focusing:[10,18],
                    surprised:[16,34],curious:[14,30]})[face] ?? [12,26];
                round(c,-ew/2,-eh/2,ew,eh,ew/2); c.fill();
            }
            c.restore();
        }
    });
    head.visible = app.bool('mascot');
    if (!head.visible) return head;
    head.set_pivot_point(.5,.75);
    const key = 'face' + role;
    const react = () => {
        if (!head.mapped || scope.dead) return;
        if (role === 'idle' && app.island.opened) {
            scope.after(key,800,react);
            return;
        }
        const [x,y] = global.get_pointer();
        const [hx,hy] = head.get_transformed_position();
        const dx = x-hx-head.width/2, dy = y-hy-head.height/2;
        const distance = Math.hypot(dx,dy);
        const idle = global.backend.get_core_idle_monitor().get_idletime();
        const sleeping = app.int('sleep') > 0 && idle >= app.int('sleep')*60000;
        const tracking = app.motion && app.bool('tracking') && idle < 5000;
        const next = app.face(role, sleeping, tracking && distance < 110);
        let repaint = next !== face;
        if (repaint) {
            face = next;
            move(app,head,210,{rotation_angle_z: face === 'curious' ? -6 : 0,
                translation_y: ['happy','surprised'].includes(face) ? -2 : 0});
            if (['happy','surprised'].includes(face)) scope.after(key+'bounce',200,() => move(app,head,210,{translation_y:0}));
        }
        for (const [axis,d] of [['x',dx],['y',dy]]) {
            const goal = tracking ? d / Math.max(130,distance) * 8 : 0;
            if (Math.abs(gaze[axis]-goal) > .35) {
                gaze[axis] += (goal-gaze[axis])*.6;
                repaint = true;
            }
        }
        if (app.decor && app.bool('idle-motion') && ['listening','hot','sleepy'].includes(face) &&
            !scope.sources.has(key+'pulse')) {
            phase = phase ? 0 : 5;
            const time = face === 'listening' ? 520 : 1200;
            if (face === 'listening') head.translation_y = phase ? -Math.max(1,size*.035) : 0;
            else move(app,head,time,{translation_y:phase ? -size*.035 : 0});
            scope.after(key+'pulse',time,() => {});
            repaint = true;
        }
        if (repaint) refresh();
        scope.after(key, sleeping ? 3000 : tracking ? (app.low ? 220 : distance < 220 ? 46 : 120) : 850, react);
    };
    const refresh = () => {
        head.queue_repaint();
        if (role !== 'idle') redrawGlass(head);
    };
    const blink = () => {
        if (!head.mapped || !app.motion || !app.int('blink')) return;
        scope.after(key+'blink',(app.int('blink') * (0.6+Math.random()*.8))*1000,() => {
            const once = () => {
                closed = true;
                refresh();
                scope.after(key+'open',face === 'sleepy' ? 240 : 110,() => { closed = false; refresh(); });
            };
            if (face !== 'sleeping' && !(role === 'idle' && app.island.opened)) {
                once();
                if (Math.random() < .12 && face !== 'sleepy') scope.after(key+'twice',225,once);
            }
            blink();
        });
    };
    const stop = () => {
        for (const suffix of ['', 'blink','open','twice','bounce','pulse']) scope.stop(key+suffix);
    };
    head.connect('destroy',stop);
    head.connect('notify::mapped',() => {
        if (head.mapped) { react(); blink(); }
        else stop();
        closed = false;
    });
    return head;
}
