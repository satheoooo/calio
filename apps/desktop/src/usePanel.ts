import { useCallback, useEffect, useRef, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import type { tabs } from '../../../extension/core/model.js'

const tabHeights: Record<string, number> = {
  home: 330,
  music: 235,
  calendar: 344,
  focus: 318,
  system: 310,
  battery: 236,
  network: 298,
  clipboard: 328,
  settings: 320,
  notifications: 275,
} satisfies Record<keyof typeof tabs, number>

function panelSize(open: boolean, tab: string, karaoke: boolean, hasStatus: boolean) {
  if (!open) return { width: hasStatus ? 340 : 124, height: 36 }
  if (karaoke) return { width: 998, height: 380 }
  return { width: tab === 'home' ? 1010 : 864, height: tabHeights[tab] }
}

interface PanelOptions {
  hover: boolean
  hasSong: boolean
  timerRunning: boolean
  hasSummary: boolean
  setNow: (now: number) => void
}

export function usePanel({ hover, hasSong, timerRunning, hasSummary, setNow }: PanelOptions) {
  const [tab, setTab] = useState('home')
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [karaoke, setKaraoke] = useState(false)
  const delay = useRef<number>(undefined)
  const openedByHover = useRef(false)
  const focusPanel = useRef(false)
  const relocate = useRef(true)
  const [request, setRequest] = useState(0)

  function select(key: string) {
    setKaraoke(false)
    setTab(key)
  }

  const close = useCallback(() => {
    clearTimeout(delay.current)
    setOpen(false)
    setPinned(false)
    setKaraoke(false)
    setTab((key) => (key === 'clipboard' ? 'home' : key))
  }, [])

  const show = useCallback(
    (source: 'hover' | 'click' | 'tray') => {
      clearTimeout(delay.current)
      focusPanel.current = source !== 'hover'
      openedByHover.current = source === 'hover'
      relocate.current = source === 'tray'
      setNow(Date.now())
      setOpen(true)
      // A tray click can relocate an already open panel.
      setRequest((n) => n + 1)
    },
    [setNow],
  )

  useEffect(() => {
    const size = panelSize(open, tab, karaoke, hasSong || timerRunning || hasSummary)
    invoke('layout', { ...size, focus: focusPanel.current, relocate: relocate.current }).catch(console.error)
    focusPanel.current = false
    relocate.current = false
  }, [open, tab, karaoke, hasSong, timerRunning, hasSummary, request])

  useEffect(() => {
    const subscription = listen('open-panel', () => show('tray'))
    const blur = () => {
      if (!pinned) close()
    }
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('blur', blur)
    window.addEventListener('keydown', keyboard)
    return () => {
      subscription.then((stop) => stop())
      window.removeEventListener('keydown', keyboard)
      window.removeEventListener('blur', blur)
      clearTimeout(delay.current)
    }
  }, [close, show, pinned])

  const notchEvents = {
    onClick: () => show('click'),
    onMouseEnter() {
      invoke('remember_target').catch(console.warn)
      if (hover) delay.current = window.setTimeout(() => show('hover'), 220)
    },
    onMouseLeave: () => clearTimeout(delay.current),
  }

  const panelEvents = {
    onMouseEnter: () => clearTimeout(delay.current),
    onPointerDown() {
      openedByHover.current = false
    },
    onMouseLeave() {
      if (!pinned && openedByHover.current) delay.current = window.setTimeout(close, 450)
    },
  }

  return {
    tab,
    open,
    pinned,
    karaoke,
    select,
    close,
    notchEvents,
    panelEvents,
    togglePin: () => setPinned(!pinned),
    toggleLyrics: () => setKaraoke(!karaoke),
  }
}
