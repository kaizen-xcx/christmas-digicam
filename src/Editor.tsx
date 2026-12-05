import { useEffect, useMemo, useRef, useState } from 'react'
import { Stage, Layer, Image as KImage, Text, Line, Transformer } from 'react-konva'
import type Konva from 'konva'
import { FRAMES, type Frame, type Pattern } from './frames'
import { renderStrip, pattern, type Look, type LayoutKey, type Shot } from './render'
import { GROUPS, svgUrl } from './stickers'
import { saveDesign } from './lib'
import { APP_NAME, HANDLE } from './config'

type Item = { id: string; kind: 'text' | 'sticker'; text?: string; svg?: string; src?: string; plain?: boolean; fill?: string; fontFamily?: string; fontSize?: number; w?: number; x: number; y: number; rotation: number; scaleX: number; scaleY: number }
const COLORS = ['#F4EBDD', '#0E0D12', '#B8323A', '#2E4A3A', '#E0B25C', '#FFFFFF']
const BGS = ['#0E0D12', '#16243A', '#1F3D2B', '#7E1F27', '#B8323A', '#2B1A14', '#F4EBDD', '#F2D6D3', '#DCE8F2', '#E0B25C']
const BORDERS = ['#F4EBDD', '#0E0D12', '#E0B25C', '#B8323A', '#2E4A3A', '#FFFFFF', '#16243A']
const PATTERNS: Pattern[] = ['none', 'dots', 'stripes', 'stars', 'snow', 'plaid', 'checks']
const lum = (h: string) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 }
export type Saved = { layout: LayoutKey; frameId: string; shots: (Blob | null)[]; items: Item[]; look: Partial<Frame>; lines: { points: number[]; color: string; size: number }[]; tag: boolean; photoLook?: Look; amt?: Record<string, number>; at: number }
const EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji",sans-serif'

// Die-cut sticker look: white outline + soft shadow, drawn at 2x for sharpness.
function cutout(img: HTMLImageElement, plain = false) {
  const S = 280, pad = 16, r = 10, c = document.createElement('canvas'); c.width = c.height = S + pad * 2
  const x = c.getContext('2d')!, k = Math.min(S / img.width, S / img.height), w = img.width * k, h = img.height * k
  const ox = pad + (S - w) / 2, oy = pad + (S - h) / 2
  if (!plain) for (let a = 0; a < 28; a++) x.drawImage(img, ox + Math.cos((a / 28) * 6.2832) * r, oy + Math.sin((a / 28) * 6.2832) * r, w, h)
  x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height)
  x.globalCompositeOperation = 'source-over'; x.drawImage(img, ox, oy, w, h)
  return c
}
function Sticker({ src, plain, ...p }: { src: string; plain?: boolean } & Record<string, any>) {
  const [img, setImg] = useState<HTMLCanvasElement>()
  useEffect(() => { const i = new window.Image(); i.onload = () => setImg(cutout(i, plain)); i.src = src }, [src, plain])
  return <KImage image={img} width={156} height={156} shadowColor="#000" shadowBlur={8} shadowOpacity={0.35} shadowOffsetY={3} {...p} />
}

export default function Editor({ layout, frame, setFrame, shots, onRetake, restore }: { layout: LayoutKey; frame: Frame; setFrame: (f: Frame) => void; shots: Shot[]; onRetake: () => void; restore?: Saved | null }) {
  const stage = useRef<Konva.Stage>(null), tr = useRef<Konva.Transformer>(null), n = useRef(0), init = useRef(!!restore), first = useRef(true), drawing = useRef(false), up = useRef<HTMLInputElement>(null)
  const [sel, setSel] = useState<string | null>(null), [items, setItems] = useState<Item[]>(restore?.items ?? []), [tab, setTab] = useState(''), [tag, setTag] = useState(restore?.tag ?? true), [look, setLook] = useState<Partial<Frame>>(restore?.look ?? {}), [pen, setPen] = useState(false), [photoLook, setPhotoLook] = useState<Look>(restore?.photoLook ?? 'original'), [amt, setAmt] = useState<Record<string, number>>(restore?.amt ?? { cozy: 1, digicam: 1 }), [live, setLive] = useState(restore?.amt?.[restore?.photoLook ?? ''] ?? 1), [saved, setSaved] = useState(''), [penColor, setPenColor] = useState('#F4EBDD'), [penSize, setPenSize] = useState(6), [lines, setLines] = useState<{ points: number[]; color: string; size: number }[]>(restore?.lines ?? []), [packs, setPacks] = useState<{ name: string; files: string[] }[]>([])
  const eff: Frame = useMemo(() => ({ ...frame, ...look, bg2: look.bg ? undefined : frame.bg2, ink: look.bg ? (lum(look.bg) > 140 ? '#0E0D12' : '#F4EBDD') : frame.ink, pat: look.bg || look.pattern ? (look.border ?? frame.border) : frame.pat }), [frame, look])
  const { base, g } = useMemo(() => { const c = document.createElement('canvas'); return { base: c, g: renderStrip(c, layout, eff, shots, false, photoLook, amt[photoLook] ?? 1) } }, [layout, eff, shots, photoLook, amt])
  const sc = Math.min(window.innerWidth - 32, 420) / g.W
  useEffect(() => { fetch('/stickers/index.json').then(r => r.json()).then(setPacks).catch(() => {}) }, [])
  const tabs = [...packs.map(p => ({ name: p.name, files: p.files, svgs: [] as string[], emoji: [] as string[], plain: false })), ...GROUPS.map(g => ({ ...g, files: [] as string[], plain: (g as { plain?: boolean }).plain ?? false }))]
  const act = tabs.find(t => t.name === tab) ?? tabs[0]
  useEffect(() => { const t = setTimeout(() => setAmt(a => (a[photoLook] === live ? a : { ...a, [photoLook]: live })), 150); return () => clearTimeout(t) }, [live, photoLook])
  const update = (id: string, patch: Partial<Item>) => setItems(p => p.map(i => (i.id === id ? { ...i, ...patch } : i)))

  useEffect(() => {
    if (restore && first.current) return
    setItems(p => {
      if (init.current) return p.map(i => (i.id === 'cap' ? { ...i, text: frame.caption, fill: frame.ink } : i.id === 'sub' ? { ...i, text: frame.sub, fill: frame.ink } : i))
      init.current = true
      const base = { kind: 'text' as const, fill: frame.ink, w: g.W, x: 0, rotation: 0, scaleX: 1, scaleY: 1 }
      return [
        { ...base, id: 'cap', text: frame.caption, fontFamily: 'Fraunces', fontSize: 40 * g.k, y: g.end + 14 * g.k },
        { ...base, id: 'sub', text: frame.sub, fontFamily: 'DM Sans', fontSize: 22 * g.k, y: g.end + 68 * g.k },
      ]
    })
  }, [frame])
  useEffect(() => { if (!(restore && first.current)) setLook({}) }, [frame])
  useEffect(() => { if (restore && first.current) return; setItems(p => p.map(i => (i.id === 'cap' || i.id === 'sub' ? { ...i, fill: eff.ink } : i))) }, [eff.ink])

  useEffect(() => { first.current = false }, [])
  useEffect(() => {
    const node = sel ? stage.current?.findOne('#' + sel) : null
    tr.current?.nodes(node ? [node] : []); tr.current?.getLayer()?.batchDraw()
  }, [sel, items])

  const mk = () => `i${++n.current}`
  const spot = { x: g.W / 2 - 70, y: g.H / 2 - 70, rotation: 0, scaleX: 1, scaleY: 1 }
  const add = (it: Partial<Item> & { kind: Item['kind'] }) => { const id = mk(); setItems(p => [...p, { id, ...spot, ...it }]); setSel(id) }
  const cur = items.find(i => i.id === sel)
  const common = (it: Item) => ({
    id: it.id, x: it.x, y: it.y, rotation: it.rotation, scaleX: it.scaleX, scaleY: it.scaleY, draggable: !pen,
    onMouseDown: () => { if (!pen) setSel(it.id) }, onTouchStart: () => { if (!pen) setSel(it.id) },
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => update(it.id, { x: e.target.x(), y: e.target.y() }),
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => { const t = e.target; update(it.id, { x: t.x(), y: t.y(), rotation: t.rotation(), scaleX: t.scaleX(), scaleY: t.scaleY() }) },
  })
  const save = async () => {
    try {
      const blobs = await Promise.all(shots.map(s => (s ? new Promise<Blob | null>(r => s.toBlob(r, 'image/jpeg', 0.92)) : Promise.resolve(null))))
      await saveDesign({ layout, frameId: frame.id, shots: blobs, items, look, lines, tag, photoLook, amt: { ...amt, [photoLook]: live }, at: Date.now() } satisfies Saved)
      setSaved('Saved on this device')
    } catch { setSaved('Could not save in this browser') }
  }
  const pos = () => { const q = stage.current!.getPointerPosition()!; return [q.x / sc, q.y / sc] }
  const down = (e: Konva.KonvaEventObject<any>) => {
    if (pen) { drawing.current = true; const q = pos(); setLines(l => [...l, { points: [...q, ...q], color: penColor, size: penSize }]) }
    else if (e.target === e.target.getStage()) setSel(null)
  }
  const move = () => { if (!drawing.current) return; const [x, y] = pos(); setLines(l => { const t = l[l.length - 1]; return [...l.slice(0, -1), { ...t, points: [...t.points, x, y] }] }) }
  const stop = () => { drawing.current = false }
  const download = () => {
    setSel(null)
    setTimeout(() => { const a = document.createElement('a'); a.href = stage.current!.toDataURL({ pixelRatio: 1 / sc }); a.download = `${APP_NAME.toLowerCase().replace(/\s+/g, '-')}-strip.png`; a.click() }, 80)
  }

  const story = () => {
    setSel(null)
    setTimeout(() => {
      const strip = new window.Image()
      strip.onload = () => {
        const c = document.createElement('canvas'); c.width = 1080; c.height = 1920
        const x = c.getContext('2d')!, gr = x.createLinearGradient(0, 0, 0, 1920)
        gr.addColorStop(0, eff.bg); gr.addColorStop(1, eff.bg2 ?? eff.bg); x.fillStyle = gr; x.fillRect(0, 0, 1080, 1920)
        pattern(x, eff, 1080, 1920); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 0, 1080, 1920)
        // keep clear of Instagram's top and bottom story UI
        const k = Math.min(860 / strip.width, 1340 / strip.height), w = strip.width * k, h = strip.height * k
        x.save(); x.translate(540, 960); x.rotate(-0.03); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 40; x.shadowOffsetY = 16
        x.drawImage(strip, -w / 2, -h / 2, w, h); x.restore()
        const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `${APP_NAME.toLowerCase().replace(/\s+/g, '-')}-story.png`; a.click()
      }
      strip.src = stage.current!.toDataURL({ pixelRatio: 1 / sc })
    }, 80)
  }

  return (
    <section className="result">
      <div className="stagewrap">
        <Stage ref={stage} width={g.W * sc} height={g.H * sc} scaleX={sc} scaleY={sc}
          onMouseDown={down} onTouchStart={down} onMouseMove={move} onTouchMove={move} onMouseUp={stop} onTouchEnd={stop}>
          <Layer>
            <KImage image={base} listening={false} />
            {items.map(it => it.kind === 'sticker'
              ? <Sticker key={it.id} src={it.src ?? svgUrl(it.svg!)} {...common(it)} />
              : <Text key={it.id} text={it.text} fill={it.fill} fontFamily={it.fontFamily} fontStyle={it.fontFamily === 'Fraunces' ? 'bold' : 'normal'} fontSize={it.fontSize} width={it.w} align="center" {...common(it)} />)}
            {lines.map((l, i) => <Line key={i} points={l.points} stroke={l.color} strokeWidth={l.size} lineCap="round" lineJoin="round" tension={0.4} listening={false} />)}
            {tag && <Text text={HANDLE} x={0} y={g.H - 30 * g.k} width={g.W} align="center" fontSize={16 * g.k} fontFamily="DM Sans" fill={eff.ink} opacity={0.65} listening={false} />}
            <Transformer ref={tr} keepRatio rotateEnabled anchorSize={16} borderStroke="#E0B25C" anchorStroke="#E0B25C" enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']} boundBoxFunc={(o, nb) => (Math.abs(nb.width) < 24 ? o : nb)} />
          </Layer>
        </Stage>
      </div>

      <div className="panel">
        {cur ? (
          <div className="ctl">
            {cur.kind === 'text' && <input value={cur.text} onChange={e => update(cur.id, { text: e.target.value })} aria-label="Text" />}
            {cur.kind === 'text' && <div className="sw">{COLORS.map(c => <button key={c} aria-label={c} style={{ background: c }} onClick={() => update(cur.id, { fill: c })} />)}</div>}
            <button onClick={() => { setItems(p => [...p.filter(i => i.id !== cur.id), cur]) }}>Bring to front</button>
            <button onClick={() => { setItems(p => p.filter(i => i.id !== cur.id)); setSel(null) }}>Delete</button>
          </div>
        ) : <p className="hint">Tap the caption or a sticker to edit, move, resize, rotate or delete it.</p>}

        <h3>Doodle</h3>
        <div className="ctl">
          <button className={pen ? 'primary' : ''} onClick={() => { setPen(p => !p); setSel(null) }}>Pen: {pen ? 'on' : 'off'}</button>
          <div className="sw">{COLORS.map(c => <button key={c} aria-label={c} style={{ background: c }} onClick={() => { setPenColor(c); setPen(true); setSel(null) }} />)}</div>
          <input type="range" min={2} max={24} value={penSize} onChange={e => setPenSize(+e.target.value)} aria-label="Pen size" />
          <button disabled={!lines.length} onClick={() => setLines(l => l.slice(0, -1))}>Undo</button>
          <button disabled={!lines.length} onClick={() => setLines([])}>Clear</button>
        </div>

        <h3>Photo look</h3>
        <div className="chips">{(['original', 'cozy', 'digicam'] as Look[]).map(l => <button key={l} className={'chip' + (photoLook === l ? ' on' : '')} onClick={() => { setPhotoLook(l); setLive(amt[l] ?? 1) }}>{l === 'original' ? 'Original' : l === 'cozy' ? 'Cozy' : 'Digicam'}</button>)}</div>

        {photoLook !== 'original' && <div className="ctl"><span className="hint">Intensity: {Math.round(live * 100)}%</span><input type="range" min={0} max={100} value={Math.round(live * 100)} onChange={e => setLive(+e.target.value / 100)} aria-label="Filter intensity" /></div>}

        <h3>Colors</h3>
        <div className="ctl">
          <span className="hint">Background</span>
          <div className="sw">{BGS.map(c => <button key={c} aria-label={c} style={{ background: c }} onClick={() => setLook(l => ({ ...l, bg: c }))} />)}</div>
          <span className="hint">Border</span>
          <div className="sw">{BORDERS.map(c => <button key={c} aria-label={c} style={{ background: c }} onClick={() => setLook(l => ({ ...l, border: c }))} />)}</div>
          <span className="hint">Pattern</span>
          <div className="chips">{PATTERNS.map(pt => <button key={pt} className={'chip' + (eff.pattern === pt ? ' on' : '')} onClick={() => setLook(l => ({ ...l, pattern: pt }))}>{pt}</button>)}</div>
          <button onClick={() => setLook({})}>Reset colors</button>
        </div>

        <h3>Stickers</h3>
        <div className="chips">{tabs.map(t => <button key={t.name} className={'chip' + (t.name === act.name ? ' on' : '')} onClick={() => setTab(t.name)}>{t.name}</button>)}</div>
        <div className="tray">
          {act.files.map(f => <button key={f} onClick={() => add({ kind: 'sticker', src: `/stickers/${f}` })}><img src={`/stickers/${f}`} alt="" /></button>)}
          {act.svgs.map((sv, i) => <button key={i} onClick={() => add({ kind: 'sticker', svg: sv, plain: act.plain })}><img src={svgUrl(sv)} alt="" /></button>)}
          {act.emoji.map(e => <button key={e} onClick={() => add({ kind: 'text', text: e, fontSize: 90, fontFamily: EMOJI_FONT })}>{e}</button>)}
        </div>
        <button onClick={() => up.current?.click()}>Upload your own sticker (PNG/photo)</button>
        <input ref={up} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = () => add({ kind: 'sticker', src: r.result as string }); r.readAsDataURL(f) } e.target.value = '' }} />
        <button onClick={() => add({ kind: 'text', text: 'your text', fill: '#F4EBDD', fontFamily: 'Fraunces', fontSize: 48, x: g.W / 2 - 100 })}>Add text</button>

        <h3>Frame</h3>
        <div className="chips">{FRAMES.map(f => <button key={f.id} className={'chip' + (f.id === frame.id ? ' on' : '')} onClick={() => setFrame(f)}><i style={{ background: f.bg }} />{f.name}</button>)}</div>
        <p className="hint">Changing the frame resets the caption text to that frame’s.</p>
        <div className="row"><button onClick={() => setTag(t => !t)}>Tag {HANDLE}: {tag ? 'on' : 'off'}</button><button onClick={save}>Save to re-edit</button>{saved && <span className="hint">{saved}</span>}</div>
        <div className="row"><button className="primary" onClick={download}>Download PNG</button><button className="primary" onClick={story}>Download for Story</button><button onClick={onRetake}>Retake photos</button></div>
      </div>
    </section>
  )
}
