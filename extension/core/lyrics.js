export function lyricLines(text) {
    if (typeof text !== 'string') return [];
    const offset = Number(text.match(/\[offset:([+-]?\d+)\]/i)?.[1] ?? 0)/1000;
    const lines = [];
    for (const row of text.split(/\r?\n/)) {
        const stamps = [...row.matchAll(/\[(\d{1,3}):([0-5]\d(?:\.\d{1,3})?)\]/g)];
        const words = row.replace(/\[[^\]]*\]/g,'').trim();
        for (const stamp of stamps)
            lines.push({time:Math.max(0,Number(stamp[1])*60+Number(stamp[2])+offset),text:words});
    }
    return lines.sort((a,b) => a.time-b.time);
}

export function lyricIndex(lines, seconds) {
    if (!Number.isFinite(seconds)) return -1;
    let lo = 0, hi = lines.length;
    while (lo < hi) {
        const mid = (lo+hi) >>> 1;
        if (lines[mid].time <= seconds) lo = mid+1;
        else hi = mid;
    }
    return lo-1;
}
