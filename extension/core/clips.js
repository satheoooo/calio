const types = ['x-special/gnome-copied-files','text/uri-list','image/png','image/jpeg',
    'text/plain;charset=utf-8','text/plain','utf8_string'];

export function clipType(formats) {
    const lower = formats.map(s => s.toLowerCase());
    if (lower.some(s => /passwordmanagerhint|concealedtype|sensitive|x-kde-ignore|x-keepass/.test(s)))
        return null;
    for (const type of types) {
        const index = lower.indexOf(type);
        if (index >= 0) return formats[index];
    }
    return null;
}

export function textClip(mime,text) {
    if (!text.trim() || text.includes('\0')) return null;
    if (mime === 'x-special/gnome-copied-files' || mime === 'text/uri-list') {
        const lines = text.split(/\r?\n/).filter(line => line && !line.startsWith('#'));
        if (mime === 'x-special/gnome-copied-files') {
            // A history item must never repeat a file move.
            if (lines.shift() !== 'copy') return null;
        }
        if (!lines.length) return null;
        if (lines.every(line => line.startsWith('file://'))) {
            const names = lines.map(line => {
                const base = line.split('/').pop() || '/';
                try { return decodeURIComponent(base); } catch { return base; }
            });
            return {kind:'file',text:names.join('\n')};
        }
        if (lines.length !== 1 || !/^https?:\/\//i.test(lines[0])) return null;
        text = lines[0];
    }
    return {kind:/^https?:\/\/\S+$/i.test(text.trim()) ? 'link' : 'text',text};
}

const maxItems = 24;
const maxBytes = 8 * 1024 * 1024;

export function remember(items, item) {
    const duplicate = items.findIndex(old => {
        if (old.kind !== item.kind || old.mime !== item.mime) return false;
        return item.bytes ? old.bytes?.equal(item.bytes) : old.text === item.text;
    });
    item.pinned = items[duplicate]?.pinned ?? false;
    if (duplicate !== -1) items.splice(duplicate, 1);
    items.unshift(item);
    items.sort((a, b) => Number(b.pinned) - Number(a.pinned));

    let size = items.reduce((total, entry) => total + entry.size, 0);
    while (items.length > maxItems || size > maxBytes)
        size -= items.pop().size;
}
