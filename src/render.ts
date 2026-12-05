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

export type Look = 'original' | 'cozy' | 'digicam'
// cozy = cool-shadow / warm-highlight evening glow. digicam = dreamy soft-focus 2000s point-and-shoot with a sunny yellow cast.
const LOOKS = {
  cozy: { expo: 1.0, sat: 1.0, con: 1.06, fade: 0.93, lift: 12, sh: [-9, 2, 14], hi: [12, 5, -10], noise: 4, thr: 172, blur: 0.22, bloom: 0.5, edge: false, sun: false, vig: 'rgba(8,18,40,0.3)' },
  digicam: { expo: 1.07, sat: 1.18, con: 0.94, fade: 0.95, lift: 16, sh: [6, 4, -6], hi: [24, 13, -28], noise: 10, thr: 150, blur: 0.4, bloom: 0.7, edge: true, sun: true, vig: 'rgba(70,35,0,0.28)' },
}
const mk = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
// Cross-browser blur: halve the image n times, then scale it back up (works on Safari too).
function blur(src: HTMLCanvasElement, n = 3) {
  let cur = src; const sizes = [[src.width, src.height]]
  for (let i = 0; i < n; i++) { const [pw, ph] = sizes[sizes.length - 1], t = mk(pw / 2, ph / 2), g = t.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, t.width, t.height); sizes.push([t.width, t.height]); cur = t }
  for (let i = n - 1; i >= 0; i--) { const [pw, ph] = sizes[i], t = mk(pw, ph), g = t.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, pw, ph); cur = t }
  return cur
}
function applyLook(dst: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, mode: Look, amount = 1) {
  const P = (LOOKS as Record<string, (typeof LOOKS)['cozy']>)[mode]
  if (!P || amount <= 0) return
  // Build the full-strength look off-screen, then blend it over the original by `amount`.
  const out = mk(w, h), c = out.getContext('2d')!, x = 0, y = 0
  const base = mk(w, h), bg = base.getContext('2d')!
  bg.drawImage(dst.canvas, X, Y, w, h, 0, 0, w, h)
  const img = bg.getImageData(0, 0, w, h), d = img.data, hi = bg.createImageData(w, h), hd = hi.data
  const cl = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v)
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i] * P.expo, g = d[i + 1] * P.expo, b = d[i + 2] * P.expo
    const l0 = 0.299 * r + 0.587 * g + 0.114 * b
    r = l0 + (r - l0) * P.sat; g = l0 + (g - l0) * P.sat; b = l0 + (b - l0) * P.sat
    r = (r - 128) * P.con + 128; g = (g - 128) * P.con + 128; b = (b - 128) * P.con + 128
    r = r * P.fade + P.lift; g = g * P.fade + P.lift; b = b * P.fade + P.lift
    const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255, ws = (1 - l) * (1 - l), wh = l * l, n = (Math.random() - 0.5) * P.noise
    r = cl(r + P.sh[0] * ws + P.hi[0] * wh + n); g = cl(g + P.sh[1] * ws + P.hi[1] * wh + n); b = cl(b + P.sh[2] * ws + P.hi[2] * wh + n)
    d[i] = r; d[i + 1] = g; d[i + 2] = b
    const k = Math.max(0, (0.299 * r + 0.587 * g + 0.114 * b - P.thr) / (255 - P.thr))
    hd[i] = r * k; hd[i + 1] = g * k; hd[i + 2] = b * k; hd[i + 3] = 255
  }
  bg.putImageData(img, 0, 0)
  const hc = mk(w, h); hc.getContext('2d')!.putImageData(hi, 0, 0)
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
  c.drawImage(base, x, y)
  c.globalAlpha = P.blur; c.drawImage(blur(base, 3), x, y)               // soft focus
  if (P.edge) {                                                          // dreamy lens falloff at the edges
    const e = mk(w, h), eg = e.getContext('2d')!; eg.drawImage(blur(base, 4), 0, 0)
    const m = eg.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, h * 0.8); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)')
    eg.globalCompositeOperation = 'destination-in'; eg.fillStyle = m; eg.fillRect(0, 0, w, h)
    c.globalAlpha = 1; c.drawImage(e, x, y)
  }
  c.globalAlpha = P.bloom; c.globalCompositeOperation = 'screen'; c.drawImage(blur(hc, 3), x, y)   // glow around bright spots
  c.globalAlpha = 1
  if (P.sun) {                                                           // golden sunlight leak + warm wash
    const sg = c.createRadialGradient(x + w * 0.16, y + h * 0.04, 0, x + w * 0.16, y + h * 0.04, w * 0.95)
    sg.addColorStop(0, 'rgba(255,208,90,0.6)'); sg.addColorStop(0.5, 'rgba(255,170,60,0.18)'); sg.addColorStop(1, 'rgba(255,170,60,0)')
    c.fillStyle = sg; c.fillRect(x, y, w, h)
    c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,196,80,0.2)'; c.fillRect(x, y, w, h)
  }
  c.globalCompositeOperation = 'source-over'
  const vg = c.createRadialGradient(x + w / 2, y + h / 2, h * 0.35, x + w / 2, y + h / 2, h * 0.9); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, P.vig)
  c.fillStyle = vg; c.fillRect(x, y, w, h)
  c.restore()
  dst.save(); dst.globalAlpha = Math.min(1, amount); dst.drawImage(out, X, Y); dst.restore()
}

export function renderStrip(cv: HTMLCanvasElement, layout: LayoutKey, f: Frame, shots: Shot[], caption = true, look: Look = 'original', amount = 1) {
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
      applyLook(c, x, y, sw, sh, look, amount)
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
