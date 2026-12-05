import { useEffect, useState } from 'react'
export const inApp = /Instagram|FBAN|FBAV|Snapchat|Line\//i.test(navigator.userAgent)
export const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
let ac: AudioContext | null = null
const ctxA = () => (ac = ac || new (window.AudioContext || (window as any).webkitAudioContext)())
export const unlockAudio = () => { try { ctxA().resume() } catch {} }
export function shutter() {
  try {
    const a = ctxA(), len = Math.floor(a.sampleRate * 0.09), b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    const s = a.createBufferSource(), g = a.createGain(); g.gain.value = 0.5
    s.buffer = b; s.connect(g).connect(a.destination); s.start()
  } catch {}
}
export async function fileToCanvas(f: Blob) {
  const bm = await createImageBitmap(f), c = document.createElement('canvas')
  c.width = bm.width; c.height = bm.height; c.getContext('2d')!.drawImage(bm, 0, 0); return c
}
export function useFonts() {
  const [ok, setOk] = useState(false)
  useEffect(() => { Promise.all([document.fonts.load('800 40px Fraunces'), document.fonts.load('600 22px "DM Sans"')]).finally(() => setOk(true)) }, [])
  return ok
}

// Save/restore the last design on this device (IndexedDB, never uploaded).
const db = () => new Promise<IDBDatabase>((res, rej) => { const r = indexedDB.open('digicam', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) })
export async function saveDesign(d: unknown) {
  const x = await db()
  return new Promise<void>((res, rej) => { const t = x.transaction('kv', 'readwrite'); t.objectStore('kv').put(d, 'last'); t.oncomplete = () => res(); t.onerror = () => rej(t.error) })
}
export async function loadDesign<T>(): Promise<T | null> {
  try { const x = await db(); return await new Promise<T | null>(res => { const r = x.transaction('kv').objectStore('kv').get('last'); r.onsuccess = () => res((r.result as T) ?? null); r.onerror = () => res(null) }) } catch { return null }
}
