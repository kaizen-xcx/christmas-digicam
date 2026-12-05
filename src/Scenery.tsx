import { useEffect, useRef } from 'react'

export default function Scenery() {
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = cv.current!, x = c.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, id = 0
    const fit = () => { W = c.width = innerWidth; H = c.height = innerHeight }
    fit(); addEventListener('resize', fit)
    const fl = Array.from({ length: innerWidth < 600 ? 45 : 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() * 3.5, v: 0.4 + Math.random(), p: Math.random() * 6.28 }))
    const draw = () => {
      x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,0.88)'
      for (const f of fl) {
        if (!still) { f.y += f.v; f.p += 0.01; f.x += Math.sin(f.p) * 0.4; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W } }
        x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fill()
      }
      if (!still) id = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(id); removeEventListener('resize', fit) }
  }, [])
  return (
    <>
      <canvas ref={cv} className="snow" aria-hidden="true" />
      <div className="lights" aria-hidden="true" />
      <div className="drift" aria-hidden="true" />
      <Tree />
      <Snowman />
    </>
  )
}

const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const CX = 120
const TIERS: [number, number, number][] = [[190, 296, 112], [140, 250, 92], [100, 190, 72], [60, 130, 52]] // top, bottom, half-width
const BULBS = ['#ffd36b', '#ff5d5d', '#7bb8ff', '#fff4d6', '#7be0a1']

function boughPath(top: number, bot: number, hw: number) {
  const mid = top + (bot - top) * 0.5, n = 10
  const p: number[][] = [[CX, top - 6], [CX + hw * 0.5, mid], [CX + hw, bot - 4]]
  for (let i = 1; i <= n; i++) p.push([CX + hw - (2 * hw * i) / n, bot + (i % 2 ? 9 : -3)])
  p.push([CX - hw * 0.5 - 2, mid])
  return 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'
}
const starPath = (cx: number, cy: number, R: number, r: number) =>
  'M' + Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, k = i % 2 ? r : R; return `${(cx + Math.cos(a) * k).toFixed(1)} ${(cy + Math.sin(a) * k).toFixed(1)}` }).join('L') + 'Z'

function Tree() {
  const r = rng(11)
  const needles = TIERS.flatMap(([top, bot, hw], t) => Array.from({ length: 70 }, (_, i) => {
    const y = top + r() * (bot - top), w = (hw * (y - top)) / (bot - top) * 0.92, x = CX + (r() * 2 - 1) * w, dir = x < CX ? -1 : 1
    return <path key={`${t}-${i}`} d={`M${x.toFixed(1)} ${y.toFixed(1)}l${(dir * (4 + r() * 5)).toFixed(1)} ${(3 + r() * 4).toFixed(1)}`} stroke={r() > 0.5 ? '#0a2c17' : '#6fcf86'} strokeWidth="1.3" opacity={r() > 0.5 ? 0.45 : 0.3} strokeLinecap="round" />
  }))
  const lights = TIERS.flatMap(([, bot, hw], t) => {
    const x0 = CX - hw * 0.78, x1 = CX + hw * 0.78, y0 = bot - 20, cy = bot + 12
    return [0.1, 0.3, 0.5, 0.7, 0.9].map((u, i) => {
      const x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * CX + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y0, c = BULBS[(i + t) % BULBS.length]
      return <g key={`${t}-${i}`} className="tw" style={{ animationDelay: `${((i * 3 + t * 5) % 7) * 0.25}s` }}><circle cx={x} cy={y} r="8" fill={c} opacity=".28" /><circle cx={x} cy={y} r="3.2" fill={c} /></g>
    })
  })
  const orn: [number, number, number, string][] = [[86, 262, 7.5, '#c8202f'], [152, 268, 7, '#e0b25c'], [120, 232, 8, '#c8202f'], [80, 212, 6.5, '#e0b25c'], [160, 214, 6.5, '#5b8def'], [104, 176, 6.5, '#e0b25c'], [136, 168, 6, '#c8202f'], [120, 124, 5.5, '#e0b25c'], [108, 100, 5, '#c8202f']]
  return (
    <svg className="tree" viewBox="0 0 240 345" aria-hidden="true">
      <defs>
        <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f8a4c" /><stop offset=".6" stopColor="#1b5d34" /><stop offset="1" stopColor="#0e3a21" /></linearGradient>
        <linearGradient id="ts" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".4" /></linearGradient>
        <linearGradient id="tk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4a2f1c" /><stop offset=".5" stopColor="#7a5233" /><stop offset="1" stopColor="#3b2414" /></linearGradient>
        <radialGradient id="tstar"><stop offset="0" stopColor="#fff3b0" stopOpacity=".9" /><stop offset="1" stopColor="#ffd36b" stopOpacity="0" /></radialGradient>
        <filter id="tr"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="6" /></filter>
        <filter id="tsoft"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      <ellipse cx="122" cy="330" rx="100" ry="9" fill="#000" opacity=".25" filter="url(#tsoft)" />
      <rect x="107" y="288" width="26" height="40" fill="url(#tk)" />
      <g filter="url(#tr)">{TIERS.map(([t, b, h], i) => <g key={i}><path d={boughPath(t, b, h)} fill="url(#tg)" /><path d={boughPath(t, b, h)} fill="url(#ts)" /></g>)}</g>
      {needles}
      {TIERS.map(([, bot, hw], t) => Array.from({ length: 9 }, (_, i) => { const x = CX + hw - (2 * hw * (i + 1)) / 10; return <ellipse key={`${t}-${i}`} cx={x} cy={bot + (i % 2 ? 4 : -7)} rx="9" ry="3.6" fill="#fff" opacity=".8" /> }))}
      {lights}
      {orn.map(([x, y, rr, c], i) => <g key={i}><line x1={x} y1={y - rr} x2={x} y2={y - rr - 3} stroke="#e0b25c" strokeWidth="1.2" /><circle cx={x} cy={y} r={rr} fill={c} /><circle cx={x} cy={y + rr * 0.35} r={rr * 0.8} fill="#000" opacity=".18" /><ellipse cx={x - rr * 0.35} cy={y - rr * 0.4} rx={rr * 0.3} ry={rr * 0.2} fill="#fff" opacity=".7" /></g>)}
      <circle cx={CX} cy="48" r="28" fill="url(#tstar)" /><path d={starPath(CX, 48, 17, 7.5)} fill="#ffd36b" stroke="#e0a63a" strokeWidth="1.5" strokeLinejoin="round" />
      <g>
        <rect x="26" y="304" width="46" height="36" rx="2" fill="#b8323a" /><rect x="45" y="304" width="8" height="36" fill="#f4ebdd" /><rect x="26" y="316" width="46" height="7" fill="#f4ebdd" opacity=".9" /><path d="M49 304q-14-14-16-2 2 8 16 2zM49 304q14-14 16-2-2 8-16 2z" fill="#f4ebdd" />
        <rect x="156" y="311" width="50" height="29" rx="2" fill="#2e7d4f" /><rect x="177" y="311" width="8" height="29" fill="#e0b25c" /><path d="M181 311q-13-12-15-2 2 7 15 2zM181 311q13-12 15-2-2 7-15 2z" fill="#e0b25c" />
        <rect x="96" y="320" width="34" height="22" rx="2" fill="#e0b25c" /><rect x="109" y="320" width="7" height="22" fill="#b8323a" />
      </g>
    </svg>
  )
}

function Snowman() {
  return (
    <svg className="snowman" viewBox="0 0 240 335" aria-hidden="true">
      <defs>
        <radialGradient id="sg" cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#fff" /><stop offset=".55" stopColor="#f0f5fb" /><stop offset="1" stopColor="#b3c6dd" /></radialGradient>
        <linearGradient id="sc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f6902f" /><stop offset="1" stopColor="#d4531a" /></linearGradient>
        <radialGradient id="sk" cx=".35" cy=".3"><stop offset="0" stopColor="#7a7a88" /><stop offset=".4" stopColor="#25252d" /><stop offset="1" stopColor="#0b0b0f" /></radialGradient>
        <linearGradient id="sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#101015" /><stop offset=".4" stopColor="#2c2c36" /><stop offset="1" stopColor="#0c0c10" /></linearGradient>
        <filter id="sr" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="9" /></filter>
        <filter id="ssoft"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      <ellipse cx="124" cy="324" rx="96" ry="10" fill="#000" opacity=".25" filter="url(#ssoft)" />
      <g fill="none" strokeLinecap="round">
        <path d="M84 168Q54 152 22 118M54 150Q46 134 30 130M40 132Q31 114 35 100M162 168Q192 154 220 126M190 150Q198 134 214 132M204 138Q212 120 208 106" stroke="#4b2f1c" strokeWidth="6" />
        <path d="M84 166Q54 150 24 117M162 166Q192 152 218 125" stroke="#80583a" strokeWidth="1.8" />
      </g>
      <g filter="url(#sr)"><circle cx="122" cy="250" r="72" fill="url(#sg)" /><circle cx="120" cy="162" r="53" fill="url(#sg)" /><circle cx="122" cy="93" r="39" fill="url(#sg)" /></g>
      <ellipse cx="121" cy="208" rx="46" ry="9" fill="#bfd0e4" opacity=".7" filter="url(#ssoft)" /><ellipse cx="122" cy="130" rx="34" ry="7" fill="#bfd0e4" opacity=".7" filter="url(#ssoft)" />
      <path d="M80 122Q122 150 166 120L170 138Q122 168 76 140Z" fill="#2e7d4f" /><path d="M80 122Q122 150 166 120L170 138Q122 168 76 140Z" fill="none" stroke="#17482c" strokeWidth="2" strokeDasharray="2 3" opacity=".6" />
      <path d="M96 130L98 152M114 137L115 158M132 137L131 158M150 130L148 150" stroke="#f4ebdd" strokeWidth="5" />
      <path d="M138 146Q152 178 143 214L164 216Q174 178 162 138Z" fill="#2e7d4f" /><path d="M146 160l14-2M145 178l17-2M143 196l18-2" stroke="#f4ebdd" strokeWidth="5" /><path d="M146 214v11M153 215v12M160 215v11" stroke="#2e7d4f" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="122" cy="62" rx="48" ry="8" fill="url(#sh)" /><path d="M93 62V26Q93 20 100 20H146Q152 20 152 26V62Z" fill="url(#sh)" /><rect x="93" y="46" width="59" height="11" fill="#b8323a" />
      <rect x="99" y="26" width="7" height="32" fill="#fff" opacity=".12" /><ellipse cx="122" cy="21" rx="29" ry="5" fill="#fff" /><ellipse cx="100" cy="59" rx="16" ry="3" fill="#fff" opacity=".9" />
      <path d="M140 46q10-10 18-4-4 10-18 4zM140 46q6-12 14-12-1 10-14 12z" fill="#2e7d4f" /><circle cx="141" cy="49" r="3" fill="#c8202f" /><circle cx="146" cy="50" r="3" fill="#c8202f" />
      <circle cx="97" cy="100" r="8" fill="#ff9aa8" opacity=".35" /><circle cx="148" cy="100" r="8" fill="#ff9aa8" opacity=".35" />
      <circle cx="108" cy="84" r="5" fill="url(#sk)" /><circle cx="137" cy="84" r="5" fill="url(#sk)" /><circle cx="106.5" cy="82.5" r="1.4" fill="#fff" /><circle cx="135.5" cy="82.5" r="1.4" fill="#fff" />
      <path d="M119 92L171 101L121 105Z" fill="url(#sc)" /><path d="M134 95l2 8M149 97l1.5 6M121 94l45 7" stroke="#a63d10" strokeWidth="1" opacity=".55" fill="none" />
      {[[100, 108], [108, 113.5], [118, 116.5], [128, 116.5], [138, 113.5], [146, 108]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="3" ry="2.6" fill="url(#sk)" />)}
      {[[121, 180], [121, 200], [122, 244], [122, 266], [122, 288]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="5.2" ry="4.6" fill="url(#sk)" /><circle cx={x - 1.6} cy={y - 1.6} r="1.2" fill="#fff" opacity=".7" /></g>)}
    </svg>
  )
}
