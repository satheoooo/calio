import { useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { ArrowDown, ArrowUp, ArrowLeft, Battery, ChevronLeft, ChevronRight, Copy, Cpu,
  HardDrive, MemoryStick, Pause, Pin, Play, RotateCcw, SkipForward, Trash2, Wifi, X } from 'lucide-react'
import { Timer, bytes, duration, monthGrid, percent } from '../../../extension/core/model.js'
import { Metrics, Clip, useHistory, useMetrics } from './data'

export function Calendar({today, open}: {today:Date; open?:()=>void}) {
  const [offset, change] = useState(0)
  const date = new Date(today.getFullYear(), today.getMonth() + offset, 1)
  const days = monthGrid(date.getFullYear(), date.getMonth(), 1)
  const month = date.toLocaleDateString('id-ID', {month:'long', year:'numeric'})
  const content = <>
    <header>
      {!open && <button title="Bulan sebelumnya" onClick={() => change(offset-1)}><ChevronLeft/></button>}
      <strong>{month}</strong>
      {!open && <button title="Kembali ke hari ini" onClick={() => change(0)}>Hari ini</button>}
      {!open && <button title="Bulan berikutnya" onClick={() => change(offset+1)}><ChevronRight/></button>}
    </header>
    <div className="days">
      {['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(day => <small key={day}>{open ? day[0] : day}</small>)}
      {days.map((d,i) => <span key={i} className={!offset && d === today.getDate() ? 'today' : ''}>{d}</span>)}
    </div>
  </>
  return open ? <button title="Buka kalender" className="calendar tile" onClick={open}>{content}</button> :
    <section className="month"><div><h1>{today.getDate()}</h1>
      <h2>{today.toLocaleDateString('id-ID',{weekday:'long'})}</h2>
      <p>{today.toLocaleDateString('id-ID',{month:'long', year:'numeric'})}</p>
    </div><div className="calendar">{content}</div></section>
}

const phases = {focus:'Fokus', short:'Istirahat singkat', long:'Istirahat panjang'}
export function Focus({timer, left, refresh}: {timer:Timer; left:number; refresh:()=>void}) {
  const progress = 360 * (1 - left/(timer.total ?? 1))
  return <section className="focus">
    <div className="ring" style={{background:'conic-gradient(var(--accent) ' + progress + 'deg, #ffffff26 0)'}}>
      <div><strong>{duration(Math.ceil(left/1000))}</strong><small>{timer.rounds} sesi selesai</small></div>
    </div>
    <div className="phases">{Object.entries(phases).map(([key, name]) =>
      <button key={key} title={name} className={key === timer.mode ? 'selected' : ''} onClick={() => {
        timer.mode = key; timer.reset(); refresh()
      }}>{name}<small>{timer.seconds(key)/60} m</small></button>)}
      <div className="transport">
        <button title="Atur ulang" onClick={() => {timer.reset(); refresh()}}><RotateCcw/></button>
        <button className="play" title={timer.deadline ? 'Jeda' : 'Mulai'} onClick={() => {timer.toggle(Date.now()); refresh()}}>
          {timer.deadline ? <Pause/> : <Play/>}
        </button>
        <button title="Lewati" onClick={() => {timer.next(); refresh()}}><SkipForward/></button>
      </div>
    </div>
  </section>
}

function Chart({samples, maximum = 100}: {samples:number[]; maximum?:number}) {
  const points = samples.map((value,i) => [(40-samples.length+i)*10, 78 - Math.min(1,value/maximum)*74].join(','))
  return <svg viewBox="0 0 390 80" className="chart" preserveAspectRatio="none" aria-hidden>
    <polyline fill="none" stroke="currentColor" strokeWidth="3" points={points.join(' ')}/>
  </svg>
}

const age = (s:number) => Math.floor(s/3600) + ' j ' + Math.floor((s%3600)/60) + ' m'
export function Monitor({stats, history, tab}:ReturnType<typeof useMetrics> & {tab:string}) {
  if (!stats) return <div className="empty">Membaca data sistem…</div>
  const {cpu, model, cores, total, memory, disk, uptime, battery} = stats
  if (tab === 'network') {
    return <section className="metrics">{(['download','upload'] as const).map((key,i) => {
      const points = history.map(m => m[key] ?? 0)
      const peak = Math.max(1, ...points)
      return <div key={key}><h2>{i ? <ArrowUp/> : <ArrowDown/>}{i ? 'Unggah' : 'Unduh'}</h2>
        <h1>{bytes(stats[key])}/s</h1><Chart samples={points} maximum={peak}/>
        <p>Puncak {bytes(peak)}/s</p></div>
    })}</section>
  }
  if (tab === 'battery') {
    if (!battery) return <div className="empty"><Battery/>Baterai tidak terdeteksi</div>
    const state: Record<string,string> = {Charging:'Mengisi daya', Discharging:'Menggunakan baterai', Full:'Penuh', Empty:'Kosong'}
    return <section className="metrics">
      <div><h1><Battery/>{percent(battery.charge)}</h1>
        <progress value={battery.charge} max={100}/><p>{state[battery.state] || 'Baterai'}</p></div>
      <div><p>Kesehatan <b>{percent(battery.health)}</b></p><p>Daya <b>{battery.watts?.toFixed(1) ?? '—'} W</b></p>
        {battery.seconds != null && <p>Perkiraan waktu <b>{age(battery.seconds)}</b></p>}</div>
    </section>
  }
  return <section className="metrics">
    <div><h2><Cpu/>CPU <b>{percent(cpu)}</b></h2><p>{model} · {cores.length} inti logis</p>
      <Chart samples={history.map(m => m.cpu ?? 0)}/>
      <div className="cores">{cores.map((n,i) => <i key={i} title={'CPU '+(i+1)+' · '+percent(n)} style={{opacity:.16+n*.0084}}/>)}</div>
      <p>Aktif selama {age(uptime)}</p></div>
    <div><h2><MemoryStick/>RAM <b>{percent(100*memory/total)}</b></h2><p>{bytes(memory)} / {bytes(total)}</p>
      <Chart samples={history.map(m => 100*m.memory/m.total)}/>
      {disk && <><p><HardDrive/>{bytes(disk.free)} tersedia dari {bytes(disk.total)}</p>
        <progress max={disk.total} value={disk.total-disk.free}/></>}</div>
  </section>
}

export function Stats({stats, select}: {stats?:Metrics; select:(key:string)=>void}) {
  return <div className="stats">
    <button title="Buka sistem" onClick={() => select('system')}><Cpu/>CPU <b>{percent(stats?.cpu)}</b></button>
    <button title="Buka sistem" onClick={() => select('system')}><MemoryStick/>RAM <b>{stats && percent(stats.memory/stats.total*100)}</b></button>
    {stats?.battery ? <button title="Buka baterai" onClick={() => select('battery')}><Battery/>{percent(stats.battery.charge)}</button> :
      <button title="Buka jaringan" onClick={() => select('network')}><Wifi/>{bytes(stats?.download)}/s</button>}
  </div>
}

type ClipProps = ReturnType<typeof useHistory> & {enabled:boolean; toggle:()=>void; onPaste:(ready:boolean)=>void}
export function Clipboard({clips, setClips, enabled, toggle, onPaste}: ClipProps) {
  const [kind, setKind] = useState('')
  const [search, setSearch] = useState('')
  const [view, setView] = useState<number>()
  const [result, setResult] = useState('')
  const preview = clips.find(item => item.id === view)
  const copy = async (clip:Clip, paste=false) => {
    try {
      const ready = await invoke<boolean>('copy_clip',{content:clip.text, kind:clip.kind, paste})
      if (paste) return onPaste(ready)
      setResult('Disalin')
    } catch { setResult('Gagal menyalin') }
    setTimeout(() => setResult(''), 1500)
  }
  if (preview) return <section className="preview">
    <button title="Kembali" onClick={() => setView(undefined)}><ArrowLeft/></button>
    <img src={preview.text} alt="Pratinjau"/><button title="Salin" onClick={() => copy(preview)}>{result || "Salin"}</button>
    <button title="Salin dan tempel" onClick={() => copy(preview,true)}><Copy/></button>
  </section>
  const items = clips.filter(c => !kind || c.kind === kind).filter(c => !search || (c.kind === 'image' ? 'gambar' : c.text.toLowerCase()).includes(search.toLowerCase()))
  return <section className="clips">
    <header>
      <input type="search" value={search} placeholder="Cari salinan" aria-label="Cari salinan" onChange={e => setSearch(e.target.value)}/>
      <select value={kind} aria-label="Format" onChange={e => setKind(e.target.value)}>
        <option value="">Semua</option><option value="text">Teks</option><option value="link">Tautan</option>
        <option value="image">Gambar</option><option value="file">Berkas</option>
      </select>
      <small role="status">{result || clips.length+' item di RAM'}</small>
      <button className="pill" title="Ubah pencatatan Clipboard" onClick={toggle}>{enabled ? 'Matikan riwayat' : 'Aktifkan riwayat'}</button>
      <button title="Hapus semua kecuali sematan" disabled={!clips.length} onClick={() => setClips(old => old.filter(c => c.pinned))}><Trash2/></button>
    </header>
    <div className="clipList">
      {!items.length && <div className="empty">{!enabled ? 'Riwayat dimatikan' : search || kind ? 'Tidak ada hasil' : 'Salinan baru akan muncul di sini'}</div>}
      {items.map(clip => <article key={clip.id} className="tile"><header>
        <small>{new Date(clip.id).toLocaleTimeString('id-ID',{hour:'2-digit', minute:'2-digit'})}</small>
        <button className={clip.pinned ? 'active' : ''} title={clip.pinned ? 'Lepas sematan' : 'Sematkan'}
          onClick={() => setClips(old => old.map(c => c.id === clip.id ? {...c,pinned:!c.pinned} : c)
            .sort((a,b) => Number(b.pinned) - Number(a.pinned) || b.id - a.id))}><Pin/></button>
        <button title="Hapus" onClick={() => setClips(old => old.filter(c => c.id !== clip.id))}><X/></button>
      </header>
      {clip.kind === 'image' ? <button title="Pratinjau" onClick={() => setView(clip.id)}><img src={clip.text} alt="Gambar"/></button>
        : <button className="clipText" onClick={() => copy(clip)} title="Salin">{clip.kind === 'file'
          ? JSON.parse(clip.text).map((path:string) => path.split(/[\\/]/).pop()).join('\n') : clip.text}</button>}
      <button className="copy" title="Salin dan tempel" onClick={() => copy(clip,true)}><Copy/></button></article>)}
    </div>
  </section>
}
