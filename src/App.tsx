import { useEffect, useRef, useState } from 'react'
import { FRAMES, type Frame } from './frames'
import { LAYOUTS, renderStrip, type LayoutKey, type Shot } from './render'
import Capture from './Capture'
import Editor, { type Saved } from './Editor'
import { inApp, useFonts, loadDesign, fileToCanvas, toggleMusic } from './lib'
import { APP_NAME } from './config'

function FrameThumb({ layout, frame, shots = [], ok }: { layout: LayoutKey; frame: Frame; shots?: Shot[]; ok: boolean }) {
  const r = useRef<HTMLCanvasElement>(null)
  useEffect(() => { if (r.current && ok) renderStrip(r.current, layout, frame, shots) }, [layout, frame, shots, ok])
  return <canvas ref={r} className="fthumb" />
}

export default function App() {
  const ok = useFonts()
  const [step, setStep] = useState<'layout' | 'frame' | 'capture' | 'result'>('layout')
  const [layout, setLayout] = useState<LayoutKey>('strip')
  const [frame, setFrame] = useState<Frame>(FRAMES[0])
  const [shots, setShots] = useState<Shot[]>([])
  const [restore, setRestore] = useState<Saved | null>(null), [last, setLast] = useState<Saved | null>(null), [music, setMusic] = useState(false)
  useEffect(() => { loadDesign<Saved>().then(setLast) }, [])
  const resume = async () => {
    if (!last) return
    const s = await Promise.all(last.shots.map(b => (b ? fileToCanvas(b) : null)))
    setLayout(last.layout); setFrame(FRAMES.find(f => f.id === last.frameId) ?? FRAMES[0]); setShots(s); setRestore(last); setStep('result')
  }
  const pick = (k: LayoutKey) => { setRestore(null); setLayout(k); setShots(Array(LAYOUTS[k].n).fill(null)); setStep('frame') }
  return (
    <main>
      <header><h1>{APP_NAME}</h1><button className="link" onClick={() => setMusic(toggleMusic())}>Music: {music ? 'on' : 'off'}</button>{step !== 'layout' && <button className="link" onClick={() => setStep(step === 'frame' ? 'layout' : step === 'capture' ? 'frame' : 'capture')}>Back</button>}</header>
      {inApp && <div className="banner">The camera does not work inside Instagram. Tap the ••• menu and choose “Open in Chrome” or “Open in Safari”, or <button className="link" onClick={() => navigator.clipboard?.writeText(location.href)}>copy the link</button>. Uploading photos still works here.</div>}
      {step === 'layout' && <section><h2>Pick a layout</h2>{last && <button className="card" onClick={resume}><b>Continue your last design</b><span>Saved {new Date(last.at).toLocaleString()}</span></button>}<div className="cards">
        {(Object.keys(LAYOUTS) as LayoutKey[]).map(k => <button key={k} className="card" onClick={() => pick(k)}><b>{LAYOUTS[k].name}</b><span>{LAYOUTS[k].desc}</span></button>)}
      </div></section>}
      {step === 'frame' && <section><h2>Pick a frame</h2><p className="hint">You can swap it after your photos.</p><div className="frames">
        {FRAMES.map(f => <button key={f.id} className="fcard" onClick={() => { setFrame(f); setStep('capture') }}><FrameThumb layout={layout} frame={f} ok={ok} /><span>{f.name}</span></button>)}
      </div></section>}
      {step === 'capture' && <Capture layout={layout} shots={shots} setShots={setShots} onDone={() => setStep('result')} />}
      {step === 'result' && <Editor layout={layout} frame={frame} setFrame={setFrame} shots={shots} restore={restore} onRetake={() => setStep('capture')} />}
      <footer>Made by <a href="https://instagram.com/kaizen.xcx" target="_blank" rel="noreferrer">@kaizen.xcx</a>. Your photos never leave your device.</footer>
    </main>
  )
}
