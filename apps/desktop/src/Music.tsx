import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, Mic2, Music2, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { duration } from '../../../extension/core/model.js'
import { lyricIndex, lyricLines, lyricMatch, lyricQuery } from '../../../extension/core/lyrics.js'
import { Track, usePlayer } from './data'

export function Bars({playing}: {playing?: boolean}) {
  return <span className={'bars' + (playing ? ' playing' : '')} aria-hidden>
    {Array.from({length:20}, (_,i) => <i key={i} style={{
      animationDelay: -i * .27 + 's', animationDuration: .44 + (i % 5) * .083 + 's',
    }}/>)}
  </span>
}

export function Art({song}: {song:Track | null}) {
  const [failed, setFailed] = useState<string>()
  return song?.art && song.art !== failed
    ? <img className="art" src={song.art} alt="" onError={() => setFailed(song.art!)} />
    : <span className="art fallback"><Music2 /></span>
}

type Player = ReturnType<typeof usePlayer>
type Verse = {time:number; text:string}

function Lyrics({song, position, control, enabled, enable}: {
  song:Track; position:number; control:Player['control']; enabled:boolean; enable:()=>void
}) {
  const [lines, setLines] = useState<Verse[]>([])
  const [status, setStatus] = useState('')
  const active = lyricIndex(lines, position)
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    let current = true
    async function lookup() {
      setLines([])
      setStatus('Mencari lirik…')
      const info = {...song, length:song.duration * 1e6, youtube:/chrome|brave|firefox|edge/i.test(song.source)}
      const {title, artist} = lyricQuery(info)
      const params = new URLSearchParams({track_name:title})
      if (artist && !info.youtube) params.set('artist_name', artist)
      const response = await fetch('https://lrclib.net/api/search?' + params, {signal:controller.signal})
      if (!response.ok) throw Error()
      const results = await response.json()
      if (!current) return
      const match = lyricMatch(info, results)
      const synced = lyricLines(match?.syncedLyrics)
      const plain = String(match?.plainLyrics || '').split('\n').filter(Boolean)
      setLines(synced.length ? synced : plain.map(text => ({time:Infinity, text})))
      setStatus(match?.instrumental ? 'Instrumental' : 'Pratinjau lirik tidak tersedia')
    }
    lookup().catch(() => { if (current) setStatus('Lirik tidak dapat dimuat.') }).finally(() => clearTimeout(timeout))
    return () => { current = false; clearTimeout(timeout); controller.abort() }
  }, [song.id, enabled])
  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({block:'center'})
  }, [active])
  if (!enabled) return <div className="empty"><Mic2/><p>Judul dan nama artis akan dikirim ke LRCLIB untuk mencari lirik.</p>
    <button className="pill" onClick={enable}>Aktifkan lirik</button></div>
  return <div ref={list} className="lyrics">
    {!lines.length && <p>{status}</p>}
    {lines.map((line,i) => <button key={i} disabled={!song.seek || !Number.isFinite(line.time)}
      className={i === active ? 'current' : ''} onClick={() => control('seek', line.time)}>
      {line.text || '•••'}
    </button>)}
  </div>
}

interface Props extends Player {
  now:number
  open?:()=>void
  karaoke:boolean
  toggleLyrics:()=>void
  enabled:boolean
  enable:()=>void
}

export function Music({song, control, error, now, open, karaoke, toggleLyrics, enabled, enable}:Props) {
  const [drag, setDrag] = useState<number>()
  useEffect(() => setDrag(undefined), [song?.id])
  const total = song?.duration ?? 0
  const elapsed = song ? Math.max(0, song.position + (song.playing ? (now - song.updated)/1000 : 0)) : 0
  const pos = drag ?? Math.min(total || Infinity, elapsed)
  if (!song && !open) return <div className="empty"><Music2/><h2>Belum ada musik</h2>
    <p>{error || 'Putar lagu di Spotify atau pemutar yang tersedia.'}</p></div>
  const info = <><Art song={song}/><span className="track">
    <strong>{song?.title || 'Belum ada musik'}</strong>
    <span>{song?.artist || 'Musik'}</span>
    {!open && song?.album && <span>{song.album}</span>}
  </span></>
  const controls = <div className="transport">
    <button disabled={!song?.previous} title="Sebelumnya" onClick={() => control('previous')}><SkipBack/></button>
    <button className="play" disabled={!song?.toggle} title={song?.playing ? 'Jeda' : 'Putar'} onClick={() => control('toggle')}>
      {song?.playing ? <Pause/> : <Play/>}
    </button>
    <button disabled={!song?.next} title="Berikutnya" onClick={() => control('next')}><SkipForward/></button>
  </div>
  return <section className={open ? 'album tile' : karaoke && song ? 'music karaoke' : 'music'}>
    <div className="player">
      {open ? <button className="trackInfo" onClick={open}>{info}</button> : <div className="trackInfo">{info}</div>}
      <div className="playback">
        {total > 0 && <div className="seek"><span>{duration(pos)}</span>
          <input type="range" min={0} max={total} value={pos} disabled={!song?.seek} aria-label="Posisi lagu"
            onInput={e => setDrag(e.currentTarget.valueAsNumber)}
            onPointerUp={e => {control('seek', e.currentTarget.valueAsNumber); setDrag(undefined)}}
            onKeyUp={e => {if (drag != null) {control('seek', e.currentTarget.valueAsNumber); setDrag(undefined)}}}
            onPointerCancel={() => setDrag(undefined)}/>
          <span>{duration(total)}</span>
        </div>}
        {controls}
        {!open && <div className="karaokeActions">
          <button className="pill" onClick={toggleLyrics}>{karaoke ? <ChevronLeft/> : <Mic2/>}{karaoke ? 'Kembali' : 'Karaoke'}</button>
          <Bars playing={song?.playing}/>
        </div>}
        {!open && error && <small>{error}</small>}
      </div>
    </div>
    {karaoke && song && !open && <Lyrics song={song} position={pos} control={control} enabled={enabled} enable={enable}/>}
  </section>
}
