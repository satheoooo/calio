export const tabs = {
    home: ['Beranda', 'Home'], music: ['Musik', 'Music'], system: ['Sistem', 'System'],
    network: ['Jaringan', 'Network'], battery: ['Baterai', 'Battery'], calendar: ['Kalender', 'Calendar'],
    focus: ['Fokus', 'Focus'], clipboard: ['Clipboard', 'Clipboard'],
    notifications: ['Notifikasi', 'Notifications'], settings: ['Pengaturan', 'Settings'],
};
export const blue = {
    primary:'#60A5FA', hover:'#93C5FD', active:'#2563EB', surface:'#252B36', background:'#161922',
};
export const palette = {
    lavender:'#C4B5FD', mint:'#86E7C3', peach:'#FDBA9A', gold:'#FDE68A',
    warning:'#FBBF24', hot:'#FCA5A5',
};
export const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
// Keep persisted preference keys readable across upgrades.
export const accents = {Mint:blue.primary, Lavender:palette.lavender, Sky:palette.mint, Peach:palette.peach, Sun:palette.gold};
export const accentNames = {Mint:'Calio', Lavender:'Lavender', Sky:'Mint', Peach:'Peach', Sun:'Gold'};

export function playerName(source) {
    const name = (source || '').replace(/^org\.mpris\.MediaPlayer2\./i,'').replace(/\.instance[-_.\d\w]*$/i,'');
    for (const [pattern,display] of [
        [/brave/i,'Brave'],[/spotify/i,'Spotify'],[/firefox/i,'Firefox'],[/chromium/i,'Chromium'],
        [/chrome/i,'Chrome'],[/msedge|microsoftedge/i,'Microsoft Edge'],[/vlc/i,'VLC'],
        [/applemusic|^music$/i,'Apple Music'],[/rhythmbox/i,'Rhythmbox'],[/mpv/i,'mpv'],
    ]) if (pattern.test(name)) return display;
    const short = name.replace(/\.exe$/i,'').split(/[.!/\\]/).pop().replace(/[_-]+/g,' ');
    return short.charAt(0).toUpperCase()+short.slice(1,31);
}
export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const percent = n => Number.isFinite(n) ? Math.round(n) + '%' : '—';
export const pad = n => String(n).padStart(2, '0');
export const duration = seconds => Number.isFinite(seconds)
    ? pad(Math.floor(seconds / 60)) + ':' + pad(Math.floor(seconds % 60)) : '—';
export function elapsed(seconds, t) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor(seconds / 3600 % 24);
    const minutes = Math.floor(seconds / 60 % 60);
    const prefix = days ? days + t(' hari ', 'd ') : '';
    return prefix + hours + t(' j ', 'h ') + minutes + t(' mnt', 'm');
}

export function bytes(n) {
    if (!Number.isFinite(n) || n < 0) return '—';
    const i = clamp(Math.floor(Math.log2(n || 1) / 10), 0, 4);
    return (n / 1024 ** i).toFixed(i ? 1 : 0) + ' ' + ['B','KiB','MiB','GiB','TiB'][i];
}

export function ordered(order, hidden = []) {
    return [...new Set([...order, ...Object.keys(tabs)])].filter(k =>
        Object.hasOwn(tabs, k) && (k === 'settings' || !hidden.includes(k)));
}

function cpuTimes(row) {
    const fields = row.trim().split(/\s+/);
    if (fields.length < 5) return null;
    // Waktu guest sudah termasuk dalam user dan nice.
    const v = fields.slice(1, 9).map(Number);
    if (!v.every(Number.isFinite)) return null;
    return {total: v.reduce((a,b) => a + b, 0), idle: v[3] + (v[4] ?? 0)};
}
export function cpuSample(text, detail = false) {
    if (!/^cpu[ \t]/.test(text)) return null;
    const sample = cpuTimes(text.split('\n',1)[0]);
    if (sample && detail) {
        sample.cores = new Map();
        for (const [row,id] of text.matchAll(/^cpu(\d+)[ \t]+.*$/gm)) {
            const times = cpuTimes(row);
            if (times) sample.cores.set(Number(id),times);
        }
    }
    return sample;
}
export function cpuUsage(a, b) {
    if (!a || !b || !(b.total > a.total) || b.idle < a.idle) return null;
    return 100 * clamp(1 - (b.idle - a.idle) / (b.total - a.total));
}
export function capacity(total, free) {
    if (![total, free].every(Number.isFinite) || total <= 0 || free < 0 || free > total) return null;
    return {total, free, used: total - free, pct: 100 * (total - free) / total};
}
export function memory(text) {
    const info = {};
    for (const [, k, v] of (text ?? '').matchAll(/^(\w+):\s+(\d+) kB/gm))
        info[k] = Number(v) * 1024;
    return {ram: capacity(info.MemTotal, info.MemAvailable), swap: capacity(info.SwapTotal, info.SwapFree)};
}
export function traffic(text, iface, time) {
    for (const line of (text ?? '').split('\n')) {
        const [name, data] = line.trim().split(':');
        if (data && name === iface && name !== 'lo') {
            const v = data.trim().split(/\s+/).map(Number);
            if (Number.isFinite(v[0]) && Number.isFinite(v[8]))
                return {iface, time, down: v[0], up: v[8]};
        }
    }
    return null;
}
export function speed(a,b) {
    if (!a || !b || a.iface !== b.iface || b.time <= a.time || b.down < a.down || b.up < a.up)
        return null;
    const dt = b.time - a.time;
    return {down: (b.down - a.down) / dt, up: (b.up - a.up) / dt};
}
export function temperature(raw) {
    const n = Number(raw) / 1000;
    return raw?.trim() && n > -20 && n < 150 ? n : null;
}
export function batteryState(data) {
    if (!data?.IsPresent || data.Type !== 2 || !Number.isFinite(data.Percentage)) return null;
    const {State, Percentage, TimeToFull, TimeToEmpty, Capacity, EnergyRate} = data;
    return {pct: clamp(Percentage, 0, 100), charging: State === 1, full: State === 4,
        plugged: [1,4,5].includes(State), time: State === 1 ? TimeToFull : State === 2 ? TimeToEmpty : 0,
        health: Capacity > 0 ? Capacity : null, watts: EnergyRate > 0 ? EnergyRate : null, state: State};
}
export function monthGrid(year, month, firstDay) {
    const offset = (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    return Array.from({length: Math.ceil((offset + days) / 7) * 7}, (_, i) =>
        i < offset || i >= offset + days ? null : i - offset + 1);
}
export function high(value, limit, active) {
    return Number.isFinite(value) && value >= limit - (active ? 4 : 0);
}
export function expression(s) {
    for (const [flag, face] of [['hot','hot'],['ram','worried'],['low','sleepy'],['sleep','sleeping'],
        ['focus','focusing'],['charging','charging'],['playing','listening'],['near','curious']])
        if (s[flag]) return face;
    return 'normal';
}
export class Alerts {
    items = [];
    seen = new Map();
    push(key, text, priority, now) {
        if (now - (this.seen.get(key) ?? -Infinity) < (priority > 1 ? 15000 : 3000)) return;
        this.seen.set(key, now);
        this.items.push({key,text,priority,now});
        this.items.sort((a,b) => b.priority - a.priority);
        this.items.splice(4);
    }
    take(now) {
        this.items = this.items.filter(x => now - x.now < 12000);
        return this.items.shift();
    }
}
export class Timer {
    mode = 'focus';
    rounds = 0;
    deadline = null;
    constructor(seconds) {
        this.seconds = seconds;
        this.reset();
    }
    reset() {
        this.deadline = null;
        this.left = this.total = this.seconds(this.mode) * 1000;
    }
    remaining(now) {
        return this.deadline === null ? this.left : Math.max(0, this.deadline - now);
    }
    toggle(now) {
        if (this.deadline === null) this.deadline = now + this.left;
        else {
            this.left = this.remaining(now);
            this.deadline = null;
        }
    }
    next() {
        if (this.mode === 'focus') {
            this.rounds++;
            this.mode = this.rounds % 4 === 0 ? 'long' : 'short';
        } else {
            this.mode = 'focus';
        }
        this.reset();
    }
}
// Group nearby colours so that a vivid area survives a mostly neutral cover.
export function coverColor(pixels,channels) {
    const buckets = new Map();
    for (let i=0;i<pixels.length;i+=channels) {
        if (channels === 4 && pixels[i+3] < 128) continue;
        const [r,g,b] = [pixels[i],pixels[i+1],pixels[i+2]];
        const key = (r>>6)*16 + (g>>6)*4 + (b>>6);
        const bucket = buckets.get(key) ?? {sum:[0,0,0],n:0,weight:0};
        bucket.n++;
        bucket.sum[0]+=r;
        bucket.sum[1]+=g;
        bucket.sum[2]+=b;
        bucket.weight += 24+Math.max(r,g,b)-Math.min(r,g,b);
        buckets.set(key,bucket);
    }
    const top = [...buckets.values()].sort((a,b) => b.weight-a.weight)[0];
    return top ? top.sum.map(value => Math.round(value/top.n)) : null;
}

export function mediaInfo(properties) {
    const meta = properties?.Metadata;
    if (!meta || !Object.keys(meta).length || properties.PlaybackStatus === 'Stopped') return null;
    return {youtube:/^https?:\/\/(?:[\w-]+\.)*(?:youtube\.com|youtu\.be)\//i.test(meta['xesam:url']),
        title: meta['xesam:title'], artist: meta['xesam:artist']?.join?.(', '),
        album: meta['xesam:album'], art: meta['mpris:artUrl'], id: meta['mpris:trackid'],
        year: meta['xesam:contentCreated']?.match?.(/^\d{4}/)?.[0],
        length: meta['mpris:length'], playing: properties.PlaybackStatus === 'Playing'};
}
