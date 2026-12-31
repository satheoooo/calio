import { useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { ArrowLeft, Copy, Pin, Trash2, X } from 'lucide-react'
import type { Clip, useHistory } from './data'

type ClipProps = ReturnType<typeof useHistory> & {
  enabled: boolean
  toggle: () => void
  onPaste: (ready: boolean) => void
}

function clipLabel(clip: Clip) {
  if (clip.kind !== 'file') return clip.text
  return JSON.parse(clip.text)
    .map((path: string) => path.split(/[\\/]/).pop())
    .join('\n')
}

export function Clipboard({ clips, setClips, enabled, toggle, onPaste }: ClipProps) {
  const [kind, setKind] = useState('')
  const [search, setSearch] = useState('')
  const [view, setView] = useState<number>()
  const [result, setResult] = useState('')
  const preview = clips.find((item) => item.id === view)

  function togglePin(id: number) {
    setClips((old) => {
      const updated = old.map((clip) => (clip.id === id ? { ...clip, pinned: !clip.pinned } : clip))
      return updated.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.id - a.id)
    })
  }

  const copy = async (clip: Clip, paste = false) => {
    try {
      const ready = await invoke<boolean>('copy_clip', { content: clip.text, kind: clip.kind, paste })
      if (paste) return onPaste(ready)
      setResult('Disalin')
    } catch {
      setResult('Gagal menyalin')
    }
    setTimeout(() => setResult(''), 1500)
  }
  if (preview)
    return (
      <section className="preview">
        <button title="Kembali" onClick={() => setView(undefined)}>
          <ArrowLeft />
        </button>
        <img src={preview.text} alt="Pratinjau" />
        <button title="Salin" onClick={() => copy(preview)}>
          {result || 'Salin'}
        </button>
        <button title="Salin dan tempel" onClick={() => copy(preview, true)}>
          <Copy />
        </button>
      </section>
    )

  const query = search.toLowerCase()
  const items = clips.filter((clip) => {
    if (kind && clip.kind !== kind) return false
    if (!query) return true
    const text = clip.kind === 'image' ? 'gambar' : clip.text.toLowerCase()
    return text.includes(query)
  })
  const empty = !enabled ? 'Riwayat dimatikan' : search || kind ? 'Tidak ada hasil' : 'Salinan baru akan muncul di sini'

  return (
    <section className="clips">
      <header>
        <input
          type="search"
          value={search}
          placeholder="Cari salinan"
          aria-label="Cari salinan"
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={kind} aria-label="Format" onChange={(e) => setKind(e.target.value)}>
          <option value="">Semua</option>
          <option value="text">Teks</option>
          <option value="link">Tautan</option>
          <option value="image">Gambar</option>
          <option value="file">Berkas</option>
        </select>
        <small role="status">{result || clips.length + ' item di RAM'}</small>
        <button className="pill" title="Ubah pencatatan Clipboard" onClick={toggle}>
          {enabled ? 'Matikan riwayat' : 'Aktifkan riwayat'}
        </button>
        <button
          title="Hapus semua kecuali sematan"
          disabled={!clips.length}
          onClick={() => setClips((old) => old.filter((c) => c.pinned))}
        >
          <Trash2 />
        </button>
      </header>
      <div className="clipList">
        {!items.length && <div className="empty">{empty}</div>}
        {items.map((clip) => (
          <article key={clip.id} className="tile">
            <header>
              <small>{new Date(clip.id).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</small>
              <button
                className={clip.pinned ? 'active' : ''}
                title={clip.pinned ? 'Lepas sematan' : 'Sematkan'}
                onClick={() => togglePin(clip.id)}
              >
                <Pin />
              </button>
              <button title="Hapus" onClick={() => setClips((old) => old.filter((c) => c.id !== clip.id))}>
                <X />
              </button>
            </header>
            {clip.kind === 'image' ? (
              <button title="Pratinjau" onClick={() => setView(clip.id)}>
                <img src={clip.text} alt="Gambar" />
              </button>
            ) : (
              <button className="clipText" onClick={() => copy(clip)} title="Salin">
                {clipLabel(clip)}
              </button>
            )}
            <button className="copy" title="Salin dan tempel" onClick={() => copy(clip, true)}>
              <Copy />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
