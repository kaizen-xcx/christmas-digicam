import type { Frame } from './frames'
export const LAYOUTS = {
  strip: { name: 'Classic strip', desc: '4 shots, top to bottom', n: 4, cols: 1, W: 600, ar: 4 / 3 },
  grid: { name: '2×2 grid', desc: '4 shots, square', n: 4, cols: 2, W: 840, ar: 1 },
  polaroid: { name: 'Polaroid', desc: '1 big shot', n: 1, cols: 1, W: 640, ar: 1 },
}
export type LayoutKey = keyof typeof LAYOUTS
export type Shot = HTMLCanvasElement | null
const rng = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647

export function pattern(c: CanvasRenderingContext2D, f: Frame, W: number, H: number) {
  c.save(); c.fillStyle = c.strokeStyle = f.pat; const r = rng(7)
  if (f.pattern === 'dots') { c.globalAlpha = 0.55; for (let y = 18, j = 0; y < H; y += 40, j++) for (let x = j % 2 ? 38 : 18; x < W; x += 40) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill() } }
  if (f.pattern === 'stripes') { c.globalAlpha = 0.45; c.lineWidth = 16; for (let i = -H; i < W; i += 48) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.stroke() } }
  if (f.pattern === 'stars') { c.globalAlpha = 0.7; c.font = '24px serif'; for (let i = 0; i < 60; i++) c.fillText('✦', r() * W, r() * H) }
  if (f.pattern === 'snow') { c.globalAlpha = 0.6; for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(r() * W, r() * H, 2 + r() * 4, 0, 7); c.fill() } }
  if (f.pattern === 'plaid') { c.globalAlpha = 0.3; for (let x = 20; x < W; x += 90) c.fillRect(x, 0, 28, H); for (let y = 20; y < H; y += 90) c.fillRect(0, y, W, 28) }
  if (f.pattern === 'checks') { c.globalAlpha = 0.35; for (let y = 0, j = 0; y < H; y += 44, j++) for (let x = (j % 2) * 44; x < W; x += 88) c.fillRect(x, y, 44, 44) }
  c.restore()
}

export type Look = 'original' | 'cozy' | 'film'
// cozy = gentle warm phone-camera look; film = the old punchy digicam look; original = untouched.
const LOOKS = {
  cozy: { r: [1.04, 4], g: [1.0, 2], b: [0.94, 0], sat: 1.08, con: 1.03, fade: 0.94, lift: 10, noise: 3, vig: 0.12 },
  film: { r: [1.08, 8], g: [1.02, 0], b: [0.9, 0], sat: 1, con: 1.12, fade: 1, lift: 0, noise: 20, vig: 0.35 },
}
function applyLook(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, mode: Look) {
  if (mode === 'original') return
  const P = LOOKS[mode], img = c.getImageData(x, y, w, h), d = img.data
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i] * P.r[0] + P.r[1], g = d[i + 1] * P.g[0] + P.g[1], b = d[i + 2] * P.b[0] + P.b[1]
    const l = 0.299 * r + 0.587 * g + 0.114 * b, n = (Math.random() - 0.5) * P.noise
    r = l + (r - l) * P.sat; g = l + (g - l) * P.sat; b = l + (b - l) * P.sat
    d[i] = ((r - 128) * P.con + 128) * P.fade + P.lift + n
    d[i + 1] = ((g - 128) * P.con + 128) * P.fade + P.lift + n
    d[i + 2] = ((b - 128) * P.con + 128) * P.fade + P.lift + n
  }
  c.putImageData(img, x, y)
  const gr = c.createRadialGradient(x + w / 2, y + h / 2, h * 0.35, x + w / 2, y + h / 2, h * 0.85)
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${P.vig})`)
  c.fillStyle = gr; c.fillRect(x, y, w, h)
}

export function renderStrip(cv: HTMLCanvasElement, layout: LayoutKey, f: Frame, shots: Shot[], caption = true, look: Look = 'original') {
  const L = LAYOUTS[layout], pad = 36, gap = 20, cap = layout === 'polaroid' ? 200 : 140, rows = Math.ceil(L.n / L.cols)
  const sw = Math.round((L.W - 2 * pad - (L.cols - 1) * gap) / L.cols), sh = Math.round(sw / L.ar)
  const end = pad + rows * sh + (rows - 1) * gap, H = end + cap
  cv.width = L.W; cv.height = H
  const c = cv.getContext('2d')!
  if (f.bg2) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, f.bg); g.addColorStop(1, f.bg2); c.fillStyle = g } else c.fillStyle = f.bg
  c.fillRect(0, 0, L.W, H); pattern(c, f, L.W, H)
  for (let i = 0; i < L.n; i++) {
    const x = pad + (i % L.cols) * (sw + gap), y = pad + Math.floor(i / L.cols) * (sh + gap), s = shots[i]
    c.fillStyle = f.border; c.fillRect(x - 6, y - 6, sw + 12, sh + 12)
    if (s) {
      const k = Math.max(sw / s.width, sh / s.height)
      c.drawImage(s, (s.width - sw / k) / 2, (s.height - sh / k) / 2, sw / k, sh / k, x, y, sw, sh)
      applyLook(c, x, y, sw, sh, look)
    } else { c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(x, y, sw, sh) }
  }
  const k = layout === 'polaroid' ? 1.3 : 1
  if (caption) {
    c.fillStyle = f.ink; c.textAlign = 'center'
    c.font = `800 ${40 * k}px Fraunces, Georgia, serif`; c.fillText(f.caption, L.W / 2, end + 58 * k)
    c.font = `500 ${22 * k}px "DM Sans", sans-serif`; c.globalAlpha = 0.8; c.fillText(f.sub, L.W / 2, end + 94 * k); c.globalAlpha = 1
  }
  return { W: L.W, H, end, k }
}
