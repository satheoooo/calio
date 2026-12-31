import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ChevronLeft, Mic2, Music2, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { duration, playerName } from '../../../extension/core/model.js'
import { lyricIndex, lyricLines, lyricMatch, lyricQuery } from '../../../extension/core/lyrics.js'
import { Track, usePlayer } from './data'

export function Bars({ playing }: { playing?: boolean }) {
  return (
    <span className={'bars' + (playing ? ' playing' : '')} aria-hidden>
      {Array.from({ length: 20 }, (_, i) => (
        <i
          key={i}
          style={{
            animationDelay: -i * 0.27 + 's',
            animationDuration: 0.44 + (i % 5) * 0.083 + 's',
          }}
        />
      ))}
    </span>
  )
}

export function Art({ song }: { song: Track | null }) {
  const [failed, setFailed] = useState<string>()
  return song?.art && song.art !== failed ? (
    <img className="art" src={song.art} alt="" onError={() => setFailed(song.art!)} />
  ) : (
    <span className="art fallback">
      <Music2 />
    </span>
  )
}

type Player = ReturnType<typeof usePlayer>
type Verse = { time: number; text: string }

function Lyrics({
  song,
  drag,
  control,
  enabled,
  enable,
}: {
  song: Track
  drag?: number
  control: Player['control']
  enabled: boolean
  enable: () => void
}) {
  const [lines, setLines] = useState<Verse[]>([])
  const [status, setStatus] = useState('')
  const [, tick] = useState(0)
  const position = drag ?? song.position + (song.playing ? (Date.now() - song.updated) / 1000 : 0)
  const active = lyricIndex(lines, position)
  const next = lines[active + 1]?.time
  const browsing = useRef(0)
  useEffect(() => {
    if (!song.playing || drag != null || !Number.isFinite(next)) return
    const timeout = setTimeout(() => tick((t) => t + 1), Math.max(10, (next - position) * 1000))
    return () => clearTimeout(timeout)
  }, [song, drag, next, position])
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    let current = true
    async function lookup() {
      setLines([])
      setStatus('Mencari lirik…')
      const info = { ...song, length: song.duration * 1e6, youtube: /chrome|brave|firefox|edge/i.test(song.source) }
      const { title, artist } = lyricQuery(info)
      const params = new URLSearchParams({ track_name: title })
      if (artist && !info.youtube) params.set('artist_name', artist)
      const response = await fetch('https://lrclib.net/api/search?' + params, { signal: controller.signal })
      if (!response.ok) throw Error()
      const results = await response.json()
      if (!current) return
      const match = lyricMatch(info, results)
      const synced = lyricLines(match?.syncedLyrics)
      const plain = String(match?.plainLyrics || '')
        .split('\n')
        .filter(Boolean)
      setLines(synced.length ? synced : plain.map((text) => ({ time: Infinity, text })))
      setStatus(match?.instrumental ? 'Instrumental' : 'Pratinjau lirik tidak tersedia')
    }
    lookup()
      .catch(() => {
        if (current) setStatus('Lirik tidak dapat dimuat.')
      })
      .finally(() => clearTimeout(timeout))
    return () => {
      current = false
      clearTimeout(timeout)
      controller.abort()
    }
  }, [song.id, enabled])
  useEffect(() => {
    const line = list.current?.children[active]
    if (!line) return
    const timer = setTimeout(() => line.scrollIntoView({ block: 'center' }), Math.max(0, browsing.current - Date.now()))
    return () => clearTimeout(timer)
  }, [active])
  if (!enabled)
    return (
      <div className="empty">
        <Mic2 />
        <p>Judul dan nama artis akan dikirim ke LRCLIB untuk mencari lirik.</p>
        <button className="pill" title="Aktifkan LRCLIB" onClick={enable}>
          Aktifkan lirik
        </button>
      </div>
    )
  return (
    <div
      ref={list}
      className="lyrics"
      onWheel={() => {
        browsing.current = Date.now() + 3500
      }}
    >
      {!lines.length && <p>{status}</p>}
      {lines.map((line, i) => (
        <button
          key={i}
          disabled={!song.seek || !Number.isFinite(line.time)}
          title={song.seek && Number.isFinite(line.time) ? 'Putar dari ' + duration(line.time) : undefined}
          className={i === active ? 'current' : ''}
          onClick={() => control('seek', line.time)}
        >
          {line.text || '•••'}
        </button>
      ))}
    </div>
  )
}

interface Props extends Player {
  now: number
  open?: () => void
  karaoke: boolean
  toggleLyrics: () => void
  enabled: boolean
  enable: () => void
}

export function Music({ song, control, error, now, open, karaoke, toggleLyrics, enabled, enable }: Props) {
  const [drag, setDrag] = useState<number>()
  useEffect(() => setDrag(undefined), [song?.id])
  const total = song?.duration ?? 0
  const elapsed = song ? Math.max(0, song.position + (song.playing ? (now - song.updated) / 1000 : 0)) : 0
  const pos = drag ?? Math.min(total || Infinity, elapsed)
  if (!song && !open)
    return (
      <div className="empty">
        <Music2 />
        <h2>Belum ada musik</h2>
        <p>{error || 'Putar lagu di Spotify atau pemutar yang tersedia.'}</p>
      </div>
    )
  const info = (
    <>
      <Art song={song} />
      <span className="track">
        {!open && song?.source && <span className="source">{playerName(song.source)}</span>}
        <strong title={song?.title}>{song?.title || 'Belum ada musik'}</strong>
        <span>{song?.artist || 'Musik'}</span>
        {!open && song?.album && <span>{song.album}</span>}
      </span>
    </>
  )
  const controls = (
    <div className="transport">
      <button disabled={!song?.previous} title="Sebelumnya" onClick={() => control('previous')}>
        <SkipBack />
      </button>
      <button
        className="play"
        disabled={!song?.toggle}
        title={song?.playing ? 'Jeda' : 'Putar'}
        onClick={() => control('toggle')}
      >
        {song?.playing ? <Pause /> : <Play />}
      </button>
      <button disabled={!song?.next} title="Berikutnya" onClick={() => control('next')}>
        <SkipForward />
      </button>
    </div>
  )
  return (
    <section className={open ? 'album tile' : karaoke && song ? 'music karaoke' : 'music'}>
      <div key={String(karaoke)} className="player">
        {open ? (
          <button className="trackInfo" title="Buka musik" onClick={open}>
            {info}
          </button>
        ) : (
          <div className="trackInfo">{info}</div>
        )}
        <div className="playback">
          {total > 0 && (
            <div className="seek">
              <span>{duration(pos)}</span>
              <input
                type="range"
                title="Posisi lagu"
                style={{ '--position': (100 * pos) / total + '%' } as CSSProperties}
                min={0}
                max={total}
                value={pos}
                disabled={!song?.seek}
                aria-label="Posisi lagu"
                onInput={(e) => setDrag(e.currentTarget.valueAsNumber)}
                onPointerUp={(e) => {
                  control('seek', e.currentTarget.valueAsNumber)
                  setDrag(undefined)
                }}
                onKeyUp={(e) => {
                  if (drag != null) {
                    control('seek', e.currentTarget.valueAsNumber)
                    setDrag(undefined)
                  }
                }}
                onPointerCancel={() => setDrag(undefined)}
              />
              <span>{duration(total)}</span>
            </div>
          )}
          {controls}
          {!open && (
            <div className="karaokeActions">
              <button className="pill" title={karaoke ? 'Kembali' : 'Karaoke'} onClick={toggleLyrics}>
                {karaoke ? <ChevronLeft /> : <Mic2 />}
                {karaoke ? 'Kembali' : 'Karaoke'}
              </button>
              <Bars playing={song?.playing} />
            </div>
          )}
          {!open && error && <small>{error}</small>}
        </div>
      </div>
      {karaoke && song && !open && (
        <Lyrics song={song} drag={drag} control={control} enabled={enabled} enable={enable} />
      )}
    </section>
  )
}
