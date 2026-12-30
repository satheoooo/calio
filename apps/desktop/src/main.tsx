import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { AlarmClock, Bell, ChevronDown, Pin, Power, Trash2 } from 'lucide-react'
import { blue, rgb, accents, accentNames, tabs, Timer, duration } from '../../../extension/core/model.js'
import { preference, useHistory, useMetrics, usePlayer, useTint } from './data'
import { Art, Bars, Music } from './Music'
import { Calendar, Focus, Monitor, Stats, Clipboard } from './Widgets'
import './style.css'

const icons = import.meta.glob<string>('../../../extension/assets/icons/*.svg', {
  eager:true, import:'default', query:'?url'
})
const icon = (key:string) => icons['../../../extension/assets/icons/'+key+'.svg']
const phases = {focus:1500, short:300, long:900}
const materials = ['Glass','Crystal','Dark Glass','Solid','Performance']
const sizes: Record<string,number> = {
  home:330, music:235, calendar:344, focus:318, system:310, battery:236,
  network:298, clipboard:328, settings:320, notifications:275,
} satisfies Record<keyof typeof tabs, number>
if (import.meta.env.DEV)
  for (const key of Object.keys(tabs)) console.assert(!!icon(key), key)

function Mascot({playing}: {playing?:boolean}) {
  return <svg className="mascot" viewBox="0 0 100 104" aria-hidden>
    <path d="M4 55C1 34 2 0 17 0C28 0 33 15 36 24C45 22 55 22 64 24C67 15 72 0 83 0C98 0 99 34 96 55C112 96 78 104 50 104C22 104-12 96 4 55Z" fill="white"/>
    <g fill="#1b1b28">{playing ? <path fill="none" stroke="#1b1b28" strokeWidth="7" strokeLinecap="round" d="M24 67Q34 48 43 67 M57 67Q66 48 76 67"/> :
      <><rect x="28" y="51" width="12" height="26" rx="6"/><rect x="60" y="51" width="12" height="26" rx="6"/></>}</g>
  </svg>
}

function App() {
  const [tab, setTab] = useState('home')
  const [open, setOpen] = useState(false)
  const [pin, setPin] = useState(false)
  const [karaoke, setKaraoke] = useState(false)
  const [now, setNow] = useState(Date.now)
  const [timer] = useState(() => new Timer((key:keyof typeof phases) => phases[key]))
  const [alerts, setAlerts] = useState<string[]>([])
  const [summary, setSummary] = useState('')
  const [material, setMaterial] = preference('material', 'Glass')
  const [accent, setAccent] = preference<keyof typeof accents>('accent', 'Mint')
  const [lyrics, setLyrics] = preference('lyrics', false)
  const [record, setRecord] = preference('clipboard', true)
  const [hover, setHover] = preference('hover', true)
  const player = usePlayer()
  const {song} = player
  const {stats, history} = useMetrics(open && ['home','system','network','battery'].includes(tab))
  const clipboard = useHistory(record)
  const color = useTint(song?.art)
  const delay = useRef<number>(undefined)
  const focusPanel = useRef(false)
  const hovering = useRef(false)
  const relocate = useRef(true)
  const [request, setRequest] = useState(0)
  const today = new Date(now)
  const left = timer.remaining(now)
  const mini = duration(Math.ceil(left/1000))
  const hour = today.getHours()
  const greeting = hour < 11 ? 'pagi' : hour < 15 ? 'siang' : hour < 18 ? 'sore' : 'malam'
  const date = today.toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short'})
  const time = today.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}).replace('.',':')
  const select = (key:string) => { setKaraoke(false); setTab(key) }
  const close = useCallback(() => {
    clearTimeout(delay.current)
    setOpen(false)
    setPin(false)
    setKaraoke(false)
    setTab(key => key === 'clipboard' ? 'home' : key)
  }, [])
  const show = useCallback((focus:boolean, move=false) => {
    clearTimeout(delay.current)
    focusPanel.current = focus
    hovering.current = !focus
    relocate.current = move
    setNow(Date.now())
    setOpen(true)
    setRequest(n => n+1)
  }, [])

  useEffect(() => {
    const size = open ? {width:karaoke ? 998 : tab === 'home' ? 1010 : 864, height:karaoke ? 380 : sizes[tab]} :
      {width:song || timer.deadline || summary ? 340 : 124, height:36}
    invoke('layout', {...size, focus:focusPanel.current, relocate:relocate.current}).catch(console.error)
    focusPanel.current = relocate.current = false
  }, [open, tab, karaoke, !!song, !!timer.deadline, !!summary, request])
  useEffect(() => {
    const sub = listen('open-panel', () => show(true, true))
    const blur = () => { if (!pin) close() }
    const keyboard = (event:KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('blur', blur)
    window.addEventListener('keydown', keyboard)
    return () => {
      sub.then(stop => stop())
      window.removeEventListener('keydown', keyboard)
      window.removeEventListener('blur', blur)
      clearTimeout(delay.current)
    }
  }, [close, show, pin])
  useEffect(() => {
    if (!open && !timer.deadline) return
    const interval = window.setInterval(() => {
      const stamp = Date.now()
      if (timer.deadline && timer.remaining(stamp) === 0) {
        const message = timer.mode === 'focus' ? 'Sesi fokus selesai' : 'Istirahat selesai'
        timer.next()
        setAlerts(old => [message,...old].slice(0,12))
        setSummary(message)
      }
      setNow(stamp)
    }, 1000)
    return () => clearInterval(interval)
  }, [timer, open, !!timer.deadline])
  useEffect(() => {
    if (!summary) return
    const id = setTimeout(() => setSummary(''), 6500)
    return () => clearTimeout(id)
  }, [summary])

  const style = {
    '--accent':accents[accent] || blue.primary, '--hover':blue.hover, '--active':blue.active,
    '--background':rgb(blue.background).join(','), '--surface':rgb(blue.surface).join(','),
    '--tone':color || rgb(blue.surface).join(','),
  } as CSSProperties
  if (!open) return <button className="notch" style={style} onClick={() => show(true)}
    title="Buka Calio" aria-label="Buka Calio" onMouseEnter={() => {
      invoke('remember_target').catch(console.warn)
      if (hover) delay.current = window.setTimeout(() => show(false), 220)
    }} onMouseLeave={() => clearTimeout(delay.current)}>
    <span>{song && !summary && <Art song={song}/>}<strong>{summary || song?.title}</strong></span>
    <Mascot playing={song?.playing}/>
    <span>{timer.deadline ? mini : song ? <Bars playing={song.playing}/> : null}</span>
  </button>

  const music = {...player, now, karaoke, toggleLyrics:() => setKaraoke(!karaoke), enabled:lyrics, enable:() => setLyrics(true)}
  const notes = <>{alerts.length ? alerts.slice(0, tab === 'home' ? 3 : 12).map((a,i) =>
    <span className="alert" key={i}><AlarmClock/>{a}</span>) : <span className="muted">Belum ada notifikasi</span>}</>
  return <main className={'panel '+ (tab === 'music' && song ? 'tinted' : '')} data-material={material} style={style}
    onMouseEnter={() => clearTimeout(delay.current)}
    onPointerDown={() => { hovering.current = false }}
    onMouseLeave={() => { if (!pin && hovering.current) delay.current = window.setTimeout(close, 450) }}>
    <header className="toolbar">
      <button title="Beranda" onClick={() => select('home')}><Mascot playing={song?.playing}/></button>
      <span className="stamp">{date} <b>{time}</b></span>
      <nav>{Object.entries(tabs).map(([key, names]) =>
        <button key={key} title={names[0]} aria-label={names[0]} aria-pressed={tab === key}
          onClick={() => select(key)}>
          <img alt="" src={icon(key)}/>
          {key === 'notifications' && alerts.length > 0 && <i/>}
        </button>)}</nav>
      <button title={pin ? 'Lepas sematan' : 'Sematkan'} aria-pressed={pin} onClick={() => setPin(!pin)}><Pin/></button>
      <button title="Tutup panel" onClick={close}><ChevronDown/></button>
    </header>
    <div className="body" key={tab}>
      {tab === 'home' && <section className="home">
        <div className="greeting"><Mascot playing={song?.playing}/><h2>Selamat {greeting}.</h2>
          <p>{today.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</p>
          <button className="pill" title="Buka fokus" onClick={() => select('focus')}><AlarmClock/>Fokus {mini}</button>
        </div>
        <div className="dashboard">
          <Stats stats={stats} select={select}/>
          <Music {...music} open={() => select('music')}/>
          <button className="inbox tile" title="Buka notifikasi" onClick={() => select('notifications')}><strong><Bell/>Notifikasi</strong>{notes}</button>
          <Calendar today={today} open={() => select('calendar')}/>
        </div>
      </section>}
      {tab === 'music' && <Music {...music}/>}
      {['system', 'network', 'battery'].includes(tab) && <Monitor tab={tab} stats={stats} history={history}/>}
      {tab === 'calendar' && <Calendar today={today}/>}
      {tab === 'focus' && <Focus timer={timer} left={left} refresh={() => setNow(Date.now())}/>}
      {tab === 'clipboard' && <Clipboard {...clipboard} onPaste={async ready => {
        close()
        const shortcut = navigator.platform.startsWith('Mac') ? '⌘V' : 'Ctrl+V'
        setSummary('Disalin · '+shortcut)
        if (!ready) return
        await new Promise(resolve => setTimeout(resolve, 140))
        if (await invoke('finish_paste').catch(() => false)) setSummary('Disalin · cek tujuan')
      }} enabled={record} toggle={() => setRecord(!record)}/>}
      {tab === 'notifications' && <section className="notices">
        <header><h2><Bell/>Notifikasi Calio</h2><button title="Hapus semua" onClick={() => setAlerts([])}><Trash2/></button></header>{notes}
      </section>}
      {tab === 'settings' && <section className="settings">
        <div><h2>Tampilan</h2>
          <label>Bahan<select value={material} onChange={e => setMaterial(e.target.value)}>
            {materials.map(m => <option key={m}>{m}</option>)}</select></label>
          <label>Aksen<select value={accent} onChange={e => setAccent(e.target.value as keyof typeof accents)}>
            {Object.entries(accentNames).map(([m,name]) => <option key={m} value={m}>{name}</option>)}</select></label>
          <label>Buka saat disorot<input type="checkbox" checked={hover} onChange={() => setHover(!hover)}/></label>
        </div>
        <div><h2>Calio · 0.2.0</h2>
          <label>Riwayat Clipboard di RAM<input type="checkbox" checked={record} onChange={() => setRecord(!record)}/></label>
          <label>Lirik daring melalui LRCLIB<input type="checkbox" checked={lyrics} onChange={() => setLyrics(!lyrics)}/></label>
          <button className="pill" title="Keluar dari Calio" onClick={() => invoke('quit')}><Power/>Keluar dari Calio</button>
        </div>
      </section>}
    </div>
  </main>
}

createRoot(document.getElementById('root')!).render(<App/>)
