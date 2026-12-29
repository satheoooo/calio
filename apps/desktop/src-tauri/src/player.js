function run([action, seconds]) {
    let active, denied = false;
    for (const source of ['Spotify', 'Music']) {
        try {
            const app = Application(source);
            if (!app.running()) continue;
            const state = app.playerState();
            if (state === 'stopped') continue;
            if (!active || state === 'playing') active = {app, source, playing: state === 'playing'};
            if (active.playing) break;
        } catch (error) {
            if (error.errorNumber === -1743) denied = true;
        }
    }
    if (!active) {
        if (denied) throw new Error('Automation denied');
        return 'null';
    }
    const {app, source, playing} = active;
    if (action !== 'read') {
        if (action === 'toggle') app.playpause();
        if (action === 'previous') app.previousTrack();
        if (action === 'next') app.nextTrack();
        if (action === 'seek') app.playerPosition = Number(seconds);
        return 'true';
    }
    const track = app.currentTrack;
    const title = track.name(), artist = track.artist(), album = track.album();
    const duration = track.duration() / (source === 'Spotify' ? 1000 : 1);
    let art = null;
    if (source === 'Spotify') {
        try { art = track.artworkUrl(); } catch {}
    }
    return JSON.stringify({
        id: [source, artist, album, title].join('\n'), source, title, artist, album,
        art, playing, duration, position: app.playerPosition(),
        previous: true, toggle: true, next: true, seek: duration > 0,
    });
}
