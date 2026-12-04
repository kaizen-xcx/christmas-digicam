import { useEffect, useRef, useState } from 'react'
import { LAYOUTS, type LayoutKey, type Shot } from './render'
import { fileToCanvas, shutter, sleep, unlockAudio, inApp } from './lib'

function Thumb({ src }: { src: Shot }) {
  const r = useRef<HTMLCanvasElement>(null)
  useEffect(() => { const c = r.current; if (c && src) { c.width = 160; c.height = Math.round(160 * src.height / src.width); c.getContext('2d')!.drawImage(src, 0, 0, c.width, c.height) } }, [src])
  return <canvas ref={r} className="thumb-c" />
}

export default function Capture({ layout, shots, setShots, onDone }: { layout: LayoutKey; shots: Shot[]; setShots: (s: Shot[]) => void; onDone: () => void }) {
  const L = LAYOUTS[layout], vid = useRef<HTMLVideoElement>(null), file = useRef<HTMLInputElement>(null)
  const [mirror, setMirror] = useState(true), [count, setCount] = useState<number | null>(null), [flash, setFlash] = useState(false)
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [ready, setReady] = useState(false)
  const full = shots.every(Boolean)

  useEffect(() => {
    let st: MediaStream | null = null
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false })
      .then(s => { st = s; if (vid.current) { vid.current.srcObject = s; vid.current.play(); setReady(true) } })
      .catch(e => setErr(e?.name === 'NotFoundError' ? 'No camera was found on this device. Use Upload instead.' : inApp ? 'Instagram blocks the camera here. Open this page in Chrome or Safari, or upload photos instead.' : 'Camera is blocked. Allow camera access in your browser settings, or upload photos instead.'))
    return () => st?.getTracks().forEach(t => t.stop())
  }, [])

  const grab = (): HTMLCanvasElement => {
    const v = vid.current!, c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight
    const x = c.getContext('2d')!; if (mirror) { x.translate(c.width, 0); x.scale(-1, 1) }
    x.drawImage(v, 0, 0); return c
  }
  const run = async (idx: number[]) => {
    unlockAudio(); setBusy(true); const next = [...shots]
    for (const i of idx) {
      for (const n of [3, 2, 1]) { setCount(n); await sleep(800) }
      setCount(null); next[i] = grab(); setShots([...next]); shutter(); setFlash(true); setTimeout(() => setFlash(false), 180); await sleep(700)
    }
    setBusy(false)
  }
  const upload = async (files: FileList | null) => {
    if (!files) return
    const next = [...shots]; let empties = next.map((s, i) => (s ? -1 : i)).filter(i => i >= 0)
    if (!empties.length) empties = next.map((_, i) => i)
    const arr = Array.from(files).slice(0, empties.length)
    for (let k = 0; k < arr.length; k++) next[empties[k]] = await fileToCanvas(arr[k])
    setShots(next)
  }
  const empty = shots.map((s, i) => (s ? -1 : i)).filter(i => i >= 0)

  return (
    <section className="cap">
      <div className="viewfinder" style={{ aspectRatio: String(L.ar) }}>
        <video ref={vid} playsInline muted style={{ transform: mirror ? 'scaleX(-1)' : 'none' }} />
        {!ready && <p className="vf-msg">{err || 'Waking up the camera…'}</p>}
        {count && <div className="count" key={count}>{count}</div>}
        <div className={'flash' + (flash ? ' on' : '')} />
      </div>
      <div className="thumbs" style={{ gridTemplateColumns: `repeat(${L.n}, 1fr)` }}>
        {shots.map((s, i) => (
          <div key={i} className="slot">{s ? <><Thumb src={s} /><button disabled={busy || !ready} onClick={() => run([i])}>Retake</button></> : <span>{i + 1}</span>}</div>
        ))}
      </div>
      <div className="row">
        {!full && <button className="primary" disabled={busy || !ready} onClick={() => run(empty)}>{empty.length === L.n ? 'Start' : `Snap ${empty.length} left`}</button>}
        {full && <button className="primary" onClick={onDone}>Make my strip</button>}
        <button onClick={() => file.current?.click()} disabled={busy}>Upload</button>
        <button onClick={() => setMirror(m => !m)}>Mirror: {mirror ? 'on' : 'off'}</button>
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={e => { upload(e.target.files); e.target.value = '' }} />
      </div>
      {err && <p className="note">{err}</p>}
    </section>
  )
}
