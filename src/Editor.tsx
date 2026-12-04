import { useEffect, useMemo, useRef, useState } from 'react'
import { Stage, Layer, Image as KImage, Text, Transformer } from 'react-konva'
import type Konva from 'konva'
import { FRAMES, type Frame } from './frames'
import { renderStrip, type LayoutKey, type Shot } from './render'
import { GROUPS, svgUrl } from './stickers'
import { APP_NAME } from './config'

type Item = { id: string; kind: 'text' | 'sticker'; text?: string; svg?: string; fill?: string; fontFamily?: string; fontSize?: number; w?: number; x: number; y: number; rotation: number; scaleX: number; scaleY: number }
const COLORS = ['#F4EBDD', '#0E0D12', '#B8323A', '#2E4A3A', '#E0B25C', '#FFFFFF']
const EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji",sans-serif'

function Sticker({ svg, ...p }: { svg: string } & Record<string, any>) {
  const [img, setImg] = useState<HTMLImageElement>()
  useEffect(() => { const i = new window.Image(); i.onload = () => setImg(i); i.src = svgUrl(svg) }, [svg])
  return <KImage image={img} width={140} height={140} {...p} />
}

export default function Editor({ layout, frame, setFrame, shots, onRetake }: { layout: LayoutKey; frame: Frame; setFrame: (f: Frame) => void; shots: Shot[]; onRetake: () => void }) {
  const stage = useRef<Konva.Stage>(null), tr = useRef<Konva.Transformer>(null), n = useRef(0), init = useRef(false)
  const [sel, setSel] = useState<string | null>(null), [items, setItems] = useState<Item[]>([]), [tab, setTab] = useState(0)
  const { base, g } = useMemo(() => { const c = document.createElement('canvas'); return { base: c, g: renderStrip(c, layout, frame, shots, false) } }, [layout, frame, shots])
  const sc = Math.min(window.innerWidth - 32, 420) / g.W
  const update = (id: string, patch: Partial<Item>) => setItems(p => p.map(i => (i.id === id ? { ...i, ...patch } : i)))

  useEffect(() => {
    setItems(p => {
      if (init.current) return p.map(i => (i.id === 'cap' ? { ...i, text: frame.caption, fill: frame.ink } : i.id === 'sub' ? { ...i, text: frame.sub, fill: frame.ink } : i))
      init.current = true
      const base = { kind: 'text' as const, fill: frame.ink, w: g.W, x: 0, rotation: 0, scaleX: 1, scaleY: 1 }
      return [
        { ...base, id: 'cap', text: frame.caption, fontFamily: 'Fraunces', fontSize: 40 * g.k, y: g.end + 14 * g.k },
        { ...base, id: 'sub', text: frame.sub, fontFamily: 'DM Sans', fontSize: 22 * g.k, y: g.end + 68 * g.k },
      ]
    })
  }, [frame, g])

  useEffect(() => {
    const node = sel ? stage.current?.findOne('#' + sel) : null
    tr.current?.nodes(node ? [node] : []); tr.current?.getLayer()?.batchDraw()
  }, [sel, items])

  const mk = () => `i${++n.current}`
  const spot = { x: g.W / 2 - 70, y: g.H / 2 - 70, rotation: 0, scaleX: 1, scaleY: 1 }
  const add = (it: Partial<Item> & { kind: Item['kind'] }) => { const id = mk(); setItems(p => [...p, { id, ...spot, ...it }]); setSel(id) }
  const cur = items.find(i => i.id === sel)
  const common = (it: Item) => ({
    id: it.id, x: it.x, y: it.y, rotation: it.rotation, scaleX: it.scaleX, scaleY: it.scaleY, draggable: true,
    onMouseDown: () => setSel(it.id), onTouchStart: () => setSel(it.id),
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => update(it.id, { x: e.target.x(), y: e.target.y() }),
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => { const t = e.target; update(it.id, { x: t.x(), y: t.y(), rotation: t.rotation(), scaleX: t.scaleX(), scaleY: t.scaleY() }) },
  })
  const download = () => {
    setSel(null)
    setTimeout(() => { const a = document.createElement('a'); a.href = stage.current!.toDataURL({ pixelRatio: 1 / sc }); a.download = `${APP_NAME.toLowerCase().replace(/\s+/g, '-')}-strip.png`; a.click() }, 80)
  }

  return (
    <section className="result">
      <div className="stagewrap">
        <Stage ref={stage} width={g.W * sc} height={g.H * sc} scaleX={sc} scaleY={sc}
          onMouseDown={e => { if (e.target === e.target.getStage()) setSel(null) }} onTouchStart={e => { if (e.target === e.target.getStage()) setSel(null) }}>
          <Layer>
            <KImage image={base} listening={false} />
            {items.map(it => it.kind === 'sticker'
              ? <Sticker key={it.id} svg={it.svg!} {...common(it)} />
              : <Text key={it.id} text={it.text} fill={it.fill} fontFamily={it.fontFamily} fontStyle={it.fontFamily === 'Fraunces' ? 'bold' : 'normal'} fontSize={it.fontSize} width={it.w} align="center" {...common(it)} />)}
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

        <h3>Stickers</h3>
        <div className="chips">{GROUPS.map((gr, i) => <button key={gr.name} className={'chip' + (i === tab ? ' on' : '')} onClick={() => setTab(i)}>{gr.name}</button>)}</div>
        <div className="tray">
          {GROUPS[tab].svgs.map((s, i) => <button key={i} onClick={() => add({ kind: 'sticker', svg: s })}><img src={svgUrl(s)} alt="" /></button>)}
          {GROUPS[tab].emoji.map(e => <button key={e} onClick={() => add({ kind: 'text', text: e, fontSize: 90, fontFamily: EMOJI_FONT })}>{e}</button>)}
        </div>
        <button onClick={() => add({ kind: 'text', text: 'your text', fill: '#F4EBDD', fontFamily: 'Fraunces', fontSize: 48, x: g.W / 2 - 100 })}>Add text</button>

        <h3>Frame</h3>
        <div className="chips">{FRAMES.map(f => <button key={f.id} className={'chip' + (f.id === frame.id ? ' on' : '')} onClick={() => setFrame(f)}><i style={{ background: f.bg }} />{f.name}</button>)}</div>
        <p className="hint">Changing the frame resets the caption text to that frame’s.</p>
        <div className="row"><button className="primary" onClick={download}>Download PNG</button><button onClick={onRetake}>Retake photos</button></div>
      </div>
    </section>
  )
}
