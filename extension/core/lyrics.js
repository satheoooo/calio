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

// YouTube often exposes a channel as the artist and credits after a pipe.
export function lyricQuery(info) {
    const title = info.title.split(/\s*\|\s*/)[0]
        .replace(/\s*[([](?:official\s+)?(?:music video|video|audio|lyrics?|lyric video|visualizer|hd|4k)[)\]]/gi,'')
        .replace(/\s+(?:full video song|video song|song)\s*$/i,match => info.title.includes('|') ? '' : match)
        .trim();
    const parts = title.split(/\s+[-–—]\s+/);
    const split = parts.length === 2 && (info.youtube || title !== info.title || !info.artist);
    return {title:split ? parts[1] : title,artist:split ? parts[0] : info.artist?.replace(/ - Topic$/i,'')};
}

export function lyricMatch(info,results) {
    const normalize = s => typeof s === 'string' ? s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'') : '';
    const {title,artist} = lyricQuery(info);
    const candidates = results.filter(r => normalize(title) && normalize(r.trackName) === normalize(title));
    const byArtist = candidates.find(r => normalize(artist) && normalize(r.artistName) === normalize(artist));
    if (byArtist) return byArtist;
    const near = candidates.filter(r => Number.isFinite(r.duration) && Math.abs(r.duration-info.length/1e6) <= 3);
    return near.length === 1 ? near[0] : null;
}
