import { useCallback, useEffect, useRef, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { remember, textClip } from '../../../extension/core/clips.js'
import { coverColor } from '../../../extension/core/model.js'

export interface Track {
  id: string
  title: string
  artist: string
  album: string
  source: string
  duration: number
  position: number
  playing: boolean
  previous: boolean
  next: boolean
  toggle: boolean
  seek: boolean
  art: string | null
  updated: number
}

export interface Metrics {
  cpu: number | null
  model: string
  cores: number[]
  total: number
  memory: number
  download: number | null
  upload: number | null
  disk: { total: number; free: number } | null
  battery: { charge: number; health: number; state: string; watts: number; seconds: number | null } | null
  uptime: number
}

export function usePreference<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key)
    return saved === null ? initial : JSON.parse(saved)
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue] as const
}

// Schedule the next sample only after the previous native request finishes.
function usePoll<T>(fetch: () => Promise<T>, consume: (value: T) => void, interval: number | null) {
  const current = useRef({ fetch, consume })
  current.current = { fetch, consume }
  useEffect(() => {
    if (!interval) return
    let stopped = false
    let timer: number
    async function step() {
      try {
        const value = await current.current.fetch()
        if (!stopped) current.current.consume(value)
      } catch (error) {
        console.warn('Calio', error)
      } finally {
        if (!stopped) timer = window.setTimeout(step, interval!)
      }
    }
    step()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [interval])
}

export function useMetrics(visible: boolean) {
  const [stats, setStats] = useState<Metrics>()
  const [history, setHistory] = useState<Metrics[]>([])
  usePoll(
    () => invoke<Metrics>('snapshot'),
    (data) => {
      setStats(data)
      if (data.cpu != null) setHistory((old) => [...old.slice(-39), data])
    },
    visible ? 2500 : null,
  )
  return { stats, history }
}

export function usePlayer() {
  const [song, setSong] = useState<Track | null>(null)
  const [error, setError] = useState('')
  const pending = useRef(false)
  const known = useRef('')
  const read = useCallback(async () => {
    if (pending.current) return
    const track = await invoke<Track | null>('player', { action: 'read', known: known.current })
    if (pending.current) return
    setError('')
    known.current = track?.id ?? ''
    setSong((old) => {
      if (!track) return null
      const art = track.art || (track.id === old?.id ? old.art : null)
      return { ...track, art, updated: Date.now() }
    })
  }, [])
  usePoll(
    () =>
      read().catch((e) => {
        setError(String(e))
        setSong(null)
        known.current = ''
      }),
    () => {},
    error ? 30000 : song?.playing ? 2800 : 5000,
  )
  const control = useCallback(
    async (action: string, seconds?: number) => {
      if (pending.current) return
      pending.current = true
      try {
        if (!(await invoke('player', { action, seconds }))) throw new Error()
        await new Promise((resolve) => setTimeout(resolve, 250))
        pending.current = false
        await read()
      } catch {
        setError('Pemutar tidak merespons.')
      } finally {
        pending.current = false
      }
    },
    [read],
  )
  return { song, control, error }
}

export function useTint(art?: string | null) {
  const [tint, setTint] = useState<string>()
  useEffect(() => {
    setTint(undefined)
    if (!art) return
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.height = canvas.width = 16
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(img, 0, 0, 16, 16)
      const rgb = coverColor(ctx.getImageData(0, 0, 16, 16).data, 4)
      if (rgb) setTint(rgb.map((c: number) => Math.round(14 + (106 * c) / Math.max(...rgb, 120))).join(','))
    }
    img.src = art
    return () => {
      img.onload = null
    }
  }, [art])
  return tint
}

interface Sample {
  sequence: number
  files?: string
  text?: string
  image?: string
}
export interface Clip {
  id: number
  kind: string
  text: string
  pinned: boolean
  size: number
}
export function useHistory(enabled: boolean) {
  const [clips, setClips] = useState<Clip[]>([])
  const previous = useRef<number | null>(null)
  useEffect(() => {
    previous.current = null
    setClips([])
  }, [enabled])
  usePoll(
    () => invoke<Sample | null>('read_clip', { previous: previous.current }),
    (item) => {
      if (!item) {
        if (previous.current !== null) setClips([])
        previous.current = null
        return
      }
      previous.current = item.sequence
      const value = item.files
        ? { kind: 'file', text: item.files }
        : item.image
          ? { kind: 'image', text: item.image }
          : textClip('text/plain', item.text ?? '')
      if (!value) return
      const clip = { ...value, pinned: false, id: Date.now(), size: new TextEncoder().encode(value.text).length }
      setClips((old) => {
        const items = [...old]
        remember(items, clip)
        return items
      })
    },
    enabled ? 900 : null,
  )
  return { clips, setClips }
}
