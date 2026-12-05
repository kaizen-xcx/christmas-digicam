import { useEffect, useRef } from 'react'

export default function Scenery({ fly, onFly }: { fly: number; onFly: () => void }) {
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
      <Fence />
      <House />
      <Tree />
      <Snowman />
      <Sleigh key={fly} onFly={onFly} />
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

function Fence() {
  const bow = (x: number, y: number) => <g><path d={`M${x} ${y}q-14-12-18-2 2 10 18 2zM${x} ${y}q14-12 18-2-2 10-18 2z`} fill="#2e7d4f" stroke="#17482c" strokeWidth="1" /><path d={`M${x} ${y}q-6 12-12 16M${x} ${y}q6 12 12 16`} stroke="#2e7d4f" strokeWidth="3.5" fill="none" /><circle cx={x} cy={y} r="3.4" fill="#c8202f" /></g>
  return (
    <svg className="fence" aria-hidden="true">
      <defs>
        <pattern id="cs" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="16" height="16" fill="#fff" /><rect width="8" height="16" fill="#c8202f" /></pattern>
        <pattern id="cane" width="138" height="72" patternUnits="userSpaceOnUse">
          {[15, 61, 107].map(x => { const d = `M${x} 72V28a10 10 0 0 1 20 0`; return <g key={x}><path d={d} fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="9" strokeLinecap="round" transform="translate(2 1)" /><path d={d} fill="none" stroke="url(#cs)" strokeWidth="9" strokeLinecap="round" /><path d={`M${x - 2} 70V30a8 8 0 0 1 8-8`} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" /><path d={`M${x + 3} 70V30`} stroke="#000" strokeOpacity=".16" strokeWidth="2" /></g> })}
          {bow(15, 44)}
        </pattern>
      </defs>
      <rect width="100%" height="72" fill="url(#cane)" />
    </svg>
  )
}

function Sleigh({ onFly }: { onFly: () => void }) {
  return (
    <svg className="sleigh" viewBox="0 0 380 170" role="button" aria-label="Make the sleigh fly again" onClick={onFly}>
      <defs>
        <linearGradient id="slr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9414f" /><stop offset=".55" stopColor="#b3202f" /><stop offset="1" stopColor="#6e0f1c" /></linearGradient>
        <linearGradient id="gld" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff1b8" /><stop offset=".5" stopColor="#e0b25c" /><stop offset="1" stopColor="#9a6c22" /></linearGradient>
        <linearGradient id="rdr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b57a4c" /><stop offset="1" stopColor="#6b4125" /></linearGradient>
        <linearGradient id="rtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#b9c3cf" /></linearGradient>
        <radialGradient id="rn2"><stop offset="0" stopColor="#ff6b6b" /><stop offset="1" stopColor="#ff6b6b" stopOpacity="0" /></radialGradient>
        <filter id="sfur"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="2" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="3" /></filter>
        <filter id="ssb"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <ellipse cx="190" cy="160" rx="170" ry="7" fill="#000" opacity=".18" filter="url(#ssb)" />
      <g fill="#fff3c4"><circle cx="8" cy="98" r="2.6" opacity=".9" /><circle cx="22" cy="70" r="1.8" opacity=".7" /><circle cx="5" cy="128" r="2.2" opacity=".8" /><circle cx="30" cy="140" r="1.5" opacity=".6" /></g>
      <path d="M268 84Q214 66 154 90" stroke="#7a1522" strokeWidth="2.4" fill="none" /><path d="M268 86Q214 70 154 92" stroke="url(#gld)" strokeWidth="1.2" fill="none" />
      <g stroke="#5a3519" strokeWidth="5.5" strokeLinecap="round" fill="none"><path d="M322 102L346 120M312 104L330 128M276 102L254 122M286 104L272 130" /></g>
      <g fill="#2a1a10"><ellipse cx="348" cy="122" rx="4" ry="2.6" /><ellipse cx="332" cy="130" rx="4" ry="2.6" /><ellipse cx="252" cy="124" rx="4" ry="2.6" /><ellipse cx="270" cy="132" rx="4" ry="2.6" /></g>
      <ellipse cx="298" cy="90" rx="40" ry="21" fill="url(#rdr)" /><path d="M262 98Q298 114 334 98Q330 110 298 112Q268 112 262 98Z" fill="#d9b48c" opacity=".7" /><g filter="url(#sfur)"><ellipse cx="256" cy="86" rx="6" ry="5" fill="#fff" /></g>
      <path d="M326 80L346 56" stroke="#8d5a37" strokeWidth="15" strokeLinecap="round" /><path d="M334 66L346 56" stroke="#e8d3b8" strokeWidth="8" strokeLinecap="round" opacity=".7" />
      <ellipse cx="349" cy="56" rx="16" ry="12" fill="#9a6643" /><ellipse cx="362" cy="60" rx="9" ry="7" fill="#6e4429" /><ellipse cx="344" cy="40" rx="4" ry="8" fill="#9a6643" transform="rotate(-20 344 40)" />
      <circle cx="363" cy="60" r="11" fill="url(#rn2)" /><circle cx="363" cy="60" r="3.8" fill="#ff3b3b" /><circle cx="350" cy="52" r="2.6" fill="#111" /><circle cx="349.4" cy="51.2" r=".9" fill="#fff" />
      <g stroke="#5a3a22" strokeWidth="3.4" fill="none" strokeLinecap="round"><path d="M346 44Q336 26 346 10M346 44Q356 30 366 22M341 34Q330 28 326 18M352 36Q366 32 372 38M346 24Q338 20 336 14" /></g>
      <path d="M332 74Q338 86 330 96" stroke="url(#gld)" strokeWidth="4" fill="none" /><circle cx="333" cy="90" r="4.2" fill="url(#gld)" /><path d="M330 90h6" stroke="#7a5214" strokeWidth=".8" />
      <path d="M22 130Q124 144 224 130Q250 125 252 102" stroke="#6d6d78" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M22 128Q124 141 224 128Q246 124 249 103" stroke="#e7e9f0" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".85" />
      <path d="M74 116v14M158 120v12" stroke="url(#gld)" strokeWidth="4.5" />
      <path d="M30 72Q22 40 46 36L64 78Z" fill="#8a1624" /><path d="M30 72Q22 40 46 36" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" filter="url(#sfur)" />
      <path d="M30 72Q28 114 76 118L190 118Q226 114 232 72L206 80Q200 106 178 106L86 106Q60 104 58 80Z" fill="url(#slr)" /><path d="M36 78Q40 108 78 112L190 112" stroke="#fff" strokeOpacity=".28" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M46 100Q126 112 212 100" stroke="url(#gld)" strokeWidth="3.4" fill="none" /><path d="M78 100q4-6 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0" stroke="url(#gld)" strokeWidth="1.6" fill="none" />
      <path d="M228 80Q250 62 240 48Q230 40 222 52Q228 56 226 62" stroke="url(#gld)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M58 82Q124 90 200 82L206 80L58 78Z" fill="#a31a2a" />
      <path d="M118 84Q110 54 152 52Q192 54 182 86Z" fill="#b08a5c" /><path d="M118 84Q110 54 152 52" stroke="#d6b88c" strokeWidth="2" fill="none" /><path d="M138 54Q152 42 168 54" stroke="#6b4a2a" strokeWidth="3" fill="none" />
      <g><rect x="124" y="38" width="22" height="20" rx="2" fill="#2e7d4f" transform="rotate(-8 135 48)" /><rect x="133" y="38" width="4.5" height="20" fill="url(#gld)" transform="rotate(-8 135 48)" /><rect x="152" y="30" width="20" height="24" rx="2" fill="#4a7fe0" transform="rotate(6 162 42)" /><rect x="160" y="30" width="4.5" height="24" fill="#fff" transform="rotate(6 162 42)" /><rect x="168" y="46" width="18" height="16" rx="2" fill="#e0b25c" /><rect x="175" y="46" width="4.5" height="16" fill="#c8202f" /><path d="M135 38q-8-9-12-3 2 6 12 3zM135 38q8-9 12-3-2 6-12 3z" fill="url(#gld)" /></g>
      <path d="M62 90Q58 66 84 64Q108 66 104 90Z" fill="url(#slr)" /><path d="M62 90Q58 66 84 64" stroke="#fff" strokeOpacity=".3" strokeWidth="2" fill="none" /><rect x="62" y="80" width="42" height="5" fill="#1a1a1f" /><rect x="78" y="79" width="9" height="7" rx="1.5" fill="url(#gld)" />
      <circle cx="83" cy="47" r="13" fill="#f2c9a5" /><circle cx="76" cy="51" r="3.6" fill="#f08a8a" opacity=".45" /><circle cx="91" cy="51" r="3.6" fill="#f08a8a" opacity=".45" />
      <g filter="url(#sfur)"><ellipse cx="83" cy="57" rx="12.5" ry="10" fill="url(#rtn)" /><ellipse cx="83" cy="49" rx="9" ry="3" fill="#fff" /></g>
      <circle cx="78.5" cy="45" r="1.8" fill="#222" /><circle cx="88" cy="45" r="1.8" fill="#222" /><circle cx="83.5" cy="50" r="2.8" fill="#e8a187" /><path d="M78 56q5 4 10 0" stroke="#b5655a" strokeWidth="1.2" fill="none" />
      <path d="M68 42Q80 10 102 28Q92 32 96 42Z" fill="url(#slr)" /><g filter="url(#sfur)"><path d="M67 43Q82 36 97 42" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="103" cy="28" r="6" fill="#fff" /></g>
      <path d="M100 74Q132 72 164 86" stroke="#8a1624" strokeWidth="10" fill="none" strokeLinecap="round" /><g filter="url(#sfur)"><circle cx="106" cy="75" r="6" fill="#fff" /></g><circle cx="169" cy="87" r="4" fill="#f2c9a5" />
    </svg>
  )
}

function House() {
  const r = rng(5)
  const specks = Array.from({ length: 110 }, (_, i) => { const y = 76 + r() * 192, hw = y < 152 ? (106 * (y - 60)) / 92 : 106; return <circle key={i} cx={160 + (r() * 2 - 1) * hw * 0.9} cy={y} r={0.7 + r() * 1.3} fill="#3e1d0b" opacity={0.2 + r() * 0.3} /> })
  const COL = ['#d9232f', '#2e9a54', '#f2b632', '#e0509a']
  const gum = (x: number, y: number, c: string, rr = 5.5) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={rr} fill={c} /><circle cx={x} cy={y + rr * 0.4} r={rr * 0.8} fill="#000" opacity=".16" /><ellipse cx={x - rr * 0.35} cy={y - rr * 0.4} rx={rr * 0.32} ry={rr * 0.2} fill="#fff" opacity=".75" /></g>
  const roofT = [0.08, 0.23, 0.38, 0.53, 0.68, 0.83]
  const win = (x: number) => <g key={x}><ellipse cx={x + 19} cy="238" rx="34" ry="9" fill="#ffd36b" opacity=".3" filter="url(#hb)" /><rect x={x} y="180" width="38" height="40" rx="3" fill="url(#hw)" /><path d={`M${x + 19} 180V220M${x} 200H${x + 38}`} stroke="#fff" strokeWidth="3" /><rect x={x} y="180" width="38" height="40" rx="3" fill="none" stroke="#fff" strokeWidth="4.5" /><rect x={x - 5} y="220" width="48" height="7" rx="3.5" fill="#fff" />{[0, 1, 2, 3].map(i => <rect key={i} x={x - 2 + i * 12} y="226" width="5" height={5 + (i % 2) * 5} rx="2.5" fill="#fff" />)}</g>
  return (
    <svg className="house" viewBox="0 0 320 300" aria-hidden="true">
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a2612f" /><stop offset="1" stopColor="#6b3a18" /></linearGradient>
        <linearGradient id="hr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a4d22" /><stop offset="1" stopColor="#5a2e12" /></linearGradient>
        <radialGradient id="hw"><stop offset="0" stopColor="#fff3b8" /><stop offset=".6" stopColor="#ffc857" /><stop offset="1" stopColor="#e8932c" /></radialGradient>
        <pattern id="hcs" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="12" height="12" fill="#fff" /><rect width="6" height="12" fill="#c8202f" /></pattern>
        <filter id="hk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="9" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" /></filter>
        <filter id="hb"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <ellipse cx="160" cy="288" rx="140" ry="9" fill="#000" opacity=".25" filter="url(#hb)" />
      <circle cx="238" cy="38" r="12" fill="#fff" opacity=".35" filter="url(#hb)" /><circle cx="248" cy="18" r="9" fill="#fff" opacity=".25" filter="url(#hb)" />
      <g filter="url(#hk)"><rect x="224" y="62" width="28" height="62" fill="#9b4a30" /><path d="M224 78H252M224 94H252M224 110H252M238 62V78M231 78V94M245 78V94M238 94V110" stroke="#fff" strokeWidth="1.6" opacity=".7" /></g>
      <ellipse cx="238" cy="62" rx="19" ry="6" fill="#fff" />
      <g filter="url(#hk)"><path d="M54 274V152L160 62L266 152V274Z" fill="url(#hg)" /></g>
      <path d="M58 270V153L160 66L262 153V270" fill="none" stroke="#c88346" strokeWidth="2" opacity=".6" />
      {specks}
      <path d="M32 168L160 52L288 168" stroke="url(#hr)" strokeWidth="22" fill="none" strokeLinejoin="round" strokeLinecap="round" filter="url(#hk)" />
      <path d="M32 160L160 44L288 160" stroke="#dbe7f3" strokeWidth="15" fill="none" strokeLinejoin="round" strokeLinecap="round" /><path d="M32 158L160 42L288 158" stroke="#fff" strokeWidth="12" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {roofT.flatMap((t, i) => [gum(32 + 128 * t, 170 - 118 * t + 2, COL[i % 4]), gum(288 - 128 * t, 170 - 118 * t + 2, COL[(i + 2) % 4])])}
      {[0, 1, 2, 3, 4, 5, 6].map(i => <rect key={i} x={46 + i * 14} y={174 - i * 12.4} width="6" height={6 + (i % 3) * 3} rx="3" fill="#fff" />)}
      {[0, 1, 2, 3, 4, 5, 6].map(i => <rect key={i} x={268 - i * 14} y={174 - i * 12.4} width="6" height={6 + ((i + 1) % 3) * 3} rx="3" fill="#fff" />)}
      <circle cx="160" cy="118" r="15" fill="url(#hw)" /><path d="M160 103V133M145 118H175" stroke="#fff" strokeWidth="2.6" /><circle cx="160" cy="118" r="15" fill="none" stroke="#fff" strokeWidth="4.5" />
      {win(76)}{win(206)}
      <path d="M136 274V230Q136 206 160 206Q184 206 184 230V274Z" fill="#4b2410" /><path d="M136 274V230Q136 206 160 206Q184 206 184 230V274Z" fill="none" stroke="#fff" strokeWidth="5" /><path d="M160 208V274M148 212V274M172 212V274" stroke="#2f1508" strokeWidth="1.4" opacity=".7" />
      {gum(176, 248, '#f2b632', 3.8)}
      <circle cx="160" cy="228" r="11" fill="none" stroke="#2e7d4f" strokeWidth="5.5" /><g fill="#c8202f"><circle cx="153" cy="225" r="2" /><circle cx="167" cy="231" r="2" /><circle cx="160" cy="218" r="2" /></g><path d="M160 239q-7-7-10-1 2 5 10 1zM160 239q7-7 10-1-2 5-10 1z" fill="#c8202f" />
      <path d="M116 274V240a7 7 0 0 1 14 0" fill="none" stroke="url(#hcs)" strokeWidth="6.5" strokeLinecap="round" /><path d="M190 274V240a7 7 0 0 1 14 0" fill="none" stroke="url(#hcs)" strokeWidth="6.5" strokeLinecap="round" />
      <path d={'M54 266' + ' q5 9 10 0'.repeat(21)} stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      {[186, 206, 226, 246].flatMap((y, i) => [gum(62, y, COL[i % 4], 4), gum(258, y, COL[(i + 1) % 4], 4)])}
      <ellipse cx="160" cy="278" rx="132" ry="13" fill="#dbe7f3" /><ellipse cx="160" cy="275" rx="128" ry="11" fill="#fff" />
      <ellipse cx="160" cy="278" rx="50" ry="6" fill="#ffd36b" opacity=".18" />
    </svg>
  )
}
