export const svgUrl = (inner: string) =>
  'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`)
const badge = (lines: string[], bg: string, ink: string, fs = 22) =>
  `<rect x="4" y="22" width="92" height="56" rx="14" fill="${bg}" stroke="${ink}" stroke-width="3"/>` +
  lines.map((t, i) => `<text x="50" y="${50 + (i - (lines.length - 1) / 2) * fs * 1.1 + fs * 0.35}" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="${fs}" fill="${ink}">${t}</text>`).join('')
const R = '#B8323A', G = '#2E7D4F', Y = '#E0B25C', C = '#F4EBDD', K = '#0E0D12'

const christmas = [
  '<polygon points="50,10 78,50 64,50 86,80 14,80 36,50 22,50" fill="#2E7D4F"/><rect x="44" y="80" width="12" height="14" fill="#6B4430"/><circle cx="40" cy="64" r="5" fill="#B8323A"/><circle cx="60" cy="70" r="5" fill="#E0B25C"/><circle cx="50" cy="44" r="4" fill="#E0B25C"/><polygon points="50,2 53,9 60,9 55,14 57,21 50,17 43,21 45,14 40,9 47,9" fill="#E0B25C"/>',
  '<polygon points="50,6 61,38 95,38 67,58 78,92 50,71 22,92 33,58 5,38 39,38" fill="#E0B25C"/>',
  '<rect x="42" y="14" width="16" height="12" rx="3" fill="#E0B25C"/><circle cx="50" cy="60" r="32" fill="#B8323A"/><circle cx="40" cy="48" r="8" fill="#fff" opacity=".35"/><path d="M20 60Q50 76 80 60" stroke="#E0B25C" stroke-width="5" fill="none"/>',
  '<path d="M64 92V34a17 17 0 1 0-34 0" fill="none" stroke="#F4EBDD" stroke-width="14" stroke-linecap="round"/><path d="M64 92V34a17 17 0 1 0-34 0" fill="none" stroke="#B8323A" stroke-width="14" stroke-dasharray="8 12"/>',
  '<g stroke="#DCE8F2" stroke-width="6" stroke-linecap="round"><path d="M50 8V92M14 29L86 71M14 71L86 29"/></g><circle cx="50" cy="50" r="8" fill="#DCE8F2"/>',
  '<path d="M18 72Q28 12 74 22Q58 32 84 72Z" fill="#B8323A"/><rect x="12" y="68" width="76" height="16" rx="8" fill="#F4EBDD"/><circle cx="76" cy="20" r="9" fill="#F4EBDD"/>',
  '<rect x="18" y="42" width="64" height="46" fill="#B8323A"/><rect x="12" y="30" width="76" height="16" rx="3" fill="#8F232B"/><rect x="45" y="30" width="10" height="58" fill="#E0B25C"/><path d="M50 30Q30 6 28 24Q30 32 50 30Q70 32 72 24Q70 6 50 30Z" fill="#E0B25C"/>',
  '<ellipse cx="34" cy="46" rx="26" ry="12" transform="rotate(-30 34 46)" fill="#2E7D4F"/><ellipse cx="66" cy="46" rx="26" ry="12" transform="rotate(30 66 46)" fill="#3E9A62"/><circle cx="44" cy="62" r="8" fill="#B8323A"/><circle cx="58" cy="62" r="8" fill="#B8323A"/><circle cx="51" cy="72" r="8" fill="#B8323A"/>',
  `<path d="M50 14c-18 0-26 16-26 34v14l-8 10h68l-8-10V48c0-18-8-34-26-34z" fill="${Y}"/><circle cx="50" cy="84" r="7" fill="#B8923C"/><circle cx="50" cy="10" r="5" fill="${Y}"/><path d="M36 30q-6 14-4 30" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>`,
  `<path d="M30 30Q14 8 6 20M70 30Q86 8 94 20" stroke="#8A5A3A" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="54" rx="26" ry="30" fill="#A9703F"/><circle cx="40" cy="48" r="4" fill="${K}"/><circle cx="60" cy="48" r="4" fill="${K}"/><circle cx="50" cy="72" r="9" fill="${R}"/>`,
  `<circle cx="50" cy="72" r="22" fill="${C}"/><circle cx="50" cy="40" r="16" fill="${C}"/><rect x="38" y="12" width="24" height="14" fill="${K}"/><rect x="32" y="24" width="36" height="5" fill="${K}"/><circle cx="44" cy="38" r="2" fill="${K}"/><circle cx="56" cy="38" r="2" fill="${K}"/><polygon points="50,42 66,46 50,48" fill="#E8832A"/><rect x="36" y="52" width="28" height="7" rx="3" fill="${R}"/><circle cx="50" cy="68" r="3" fill="${K}"/><circle cx="50" cy="80" r="3" fill="${K}"/>`,
  `<path d="M30 10h30v40l22 18a14 14 0 0 1-8 24c-6 2-10-1-14-4L28 62z" fill="${R}"/><rect x="28" y="8" width="34" height="14" rx="4" fill="${C}"/>`,
  `<circle cx="50" cy="50" r="30" fill="none" stroke="${G}" stroke-width="16"/><circle cx="50" cy="50" r="30" fill="none" stroke="#3E9A62" stroke-width="6" stroke-dasharray="4 8"/><circle cx="34" cy="30" r="4" fill="${R}"/><circle cx="66" cy="32" r="4" fill="${R}"/><polygon points="50,82 36,96 50,90 64,96" fill="${R}"/><circle cx="50" cy="82" r="6" fill="${R}"/>`,
  `<path d="M4 18Q50 62 96 18" stroke="#2E4A3A" stroke-width="3" fill="none"/><circle cx="14" cy="32" r="7" fill="${R}"/><circle cx="32" cy="44" r="7" fill="${Y}"/><circle cx="50" cy="48" r="7" fill="#3E9A62"/><circle cx="68" cy="44" r="7" fill="#5B8DEF"/><circle cx="86" cy="32" r="7" fill="${R}"/>`,
  `<circle cx="50" cy="22" r="14" fill="#B8733A"/><rect x="34" y="34" width="32" height="34" rx="8" fill="#B8733A"/><rect x="10" y="36" width="26" height="12" rx="6" fill="#B8733A"/><rect x="64" y="36" width="26" height="12" rx="6" fill="#B8733A"/><rect x="34" y="62" width="14" height="30" rx="7" fill="#B8733A"/><rect x="52" y="62" width="14" height="30" rx="7" fill="#B8733A"/><circle cx="45" cy="20" r="2" fill="${C}"/><circle cx="55" cy="20" r="2" fill="${C}"/><circle cx="50" cy="46" r="3" fill="${C}"/><circle cx="50" cy="56" r="3" fill="${C}"/>`,
  badge(['Ho Ho Ho'], R, C, 17), badge(['Merry &amp;', 'Bright'], G, Y, 19),
]
const funny = [
  `<rect x="6" y="36" width="38" height="26" rx="9" fill="${K}"/><rect x="56" y="36" width="38" height="26" rx="9" fill="${K}"/><rect x="40" y="42" width="20" height="5" fill="${K}"/><path d="M14 42l10 0M64 42l10 0" stroke="#fff" stroke-width="3" opacity=".5"/>`,
  `<path d="M50 42c-8-12-24-14-38-4 6 16 24 20 38 8 14 12 32 8 38-8-14-10-30-8-38 4z" fill="${K}"/>`,
  `<path d="M12 72l-4-44 24 20 18-28 18 28 24-20-4 44z" fill="${Y}"/><rect x="12" y="72" width="76" height="12" fill="#C99A3A"/><circle cx="50" cy="22" r="5" fill="${R}"/><circle cx="8" cy="28" r="4" fill="${R}"/><circle cx="92" cy="28" r="4" fill="${R}"/>`,
  '<path d="M50 88C10 58 14 22 34 22c10 0 16 6 16 12 0-6 6-12 16-12 20 0 24 36-16 66z" fill="#E94B6A"/>',
  badge(['Naughty'], K, Y, 21), badge(['Nice'], G, C, 30), badge(['Elf Mode'], G, Y, 17), badge(['Sleigh!'], R, C, 22),
  badge(['Snow', 'Joke'], '#DCE8F2', '#16243A', 21), badge(['Need', 'Cocoa'], '#6B4430', C, 21), badge(['Eggnog', 'Era'], C, R, 21),
  badge(['Resolution:', 'nap'], K, C, 15), badge(['Santa’s', 'Fave'], R, Y, 20),
]
const newyear = [
  `<path d="M16 14h22l-4 40a7 7 0 0 1-14 0z" fill="${Y}" opacity=".9"/><rect x="25" y="54" width="4" height="24" fill="${C}"/><rect x="16" y="78" width="22" height="5" rx="2" fill="${C}"/><g transform="rotate(16 70 60)"><path d="M56 14h22l-4 40a7 7 0 0 1-14 0z" fill="${Y}" opacity=".9"/><rect x="65" y="54" width="4" height="24" fill="${C}"/><rect x="56" y="78" width="22" height="5" rx="2" fill="${C}"/></g><circle cx="50" cy="8" r="3" fill="${C}"/><circle cx="58" cy="4" r="2" fill="${C}"/>`,
  `<polygon points="50,8 82,88 18,88" fill="${Y}"/><path d="M30 66H70M38 44H62" stroke="${R}" stroke-width="6"/><circle cx="50" cy="8" r="7" fill="${C}"/>`,
  `<g stroke="${Y}" stroke-width="5" stroke-linecap="round"><path d="M50 8v18M50 74v18M8 50h18M74 50h18M20 20l12 12M68 68l12 12M80 20L68 32M32 68L20 80"/></g><circle cx="50" cy="50" r="5" fill="${C}"/>`,
  `<circle cx="50" cy="50" r="38" fill="${C}" stroke="${Y}" stroke-width="6"/><path d="M50 50V20M50 50L50 28" stroke="${K}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="${R}"/>`,
  `<ellipse cx="50" cy="40" rx="26" ry="32" fill="${R}"/><polygon points="50,72 44,80 56,80" fill="${R}"/><path d="M50 80Q42 88 50 96" stroke="${C}" stroke-width="3" fill="none"/><ellipse cx="40" cy="28" rx="6" ry="9" fill="#fff" opacity=".3"/>`,
  `<polygon points="10,92 22,40 60,78" fill="${Y}"/><circle cx="62" cy="30" r="4" fill="${R}"/><circle cx="78" cy="48" r="4" fill="#5B8DEF"/><rect x="44" y="14" width="8" height="8" fill="${C}"/><rect x="80" y="20" width="8" height="8" fill="${R}"/><circle cx="82" cy="72" r="4" fill="${Y}"/><rect x="60" y="56" width="7" height="7" fill="#3E9A62"/>`,
  badge(['2027'], K, Y, 32), badge(['Cheers!'], Y, K, 22), badge(['Happy', 'New Year'], K, C, 17), badge(['New Year,', 'New Me'], R, C, 17), badge(['Midnight', 'Kiss?'], '#16243A', Y, 18),
]
const cozy = [
  `<rect x="18" y="30" width="48" height="54" rx="9" fill="${C}"/><path d="M66 42h8a10 10 0 0 1 0 22h-8" fill="none" stroke="${C}" stroke-width="7"/><ellipse cx="42" cy="34" rx="20" ry="6" fill="#6B4430"/><path d="M34 22q-6-8 0-14M48 22q-6-8 0-14" stroke="${C}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`,
  `<rect x="42" y="38" width="16" height="48" rx="3" fill="${C}"/><ellipse cx="50" cy="38" rx="8" ry="3" fill="#fff"/><path d="M50 10c8 10 8 16 0 24-8-8-8-14 0-24z" fill="#FFB347"/>`,
  `<rect x="14" y="28" width="72" height="18" rx="6" fill="${R}"/><rect x="58" y="44" width="18" height="44" rx="5" fill="${R}"/><path d="M30 28v18M46 28v18" stroke="${C}" stroke-width="5"/><path d="M60 62h14M60 74h14" stroke="${C}" stroke-width="5"/>`,
  `<path d="M64 8a42 42 0 1 0 28 68A36 36 0 0 1 64 8z" fill="${C}"/><circle cx="78" cy="24" r="3" fill="${Y}"/><circle cx="88" cy="42" r="2" fill="${Y}"/><circle cx="26" cy="20" r="2" fill="${Y}"/>`,
  `<path d="M50 4Q54 46 96 50Q54 54 50 96Q46 54 4 50Q46 46 50 4Z" fill="${C}"/>`,
  `<circle cx="50" cy="52" r="34" fill="#C98F4E"/><circle cx="38" cy="42" r="4" fill="#4A2A14"/><circle cx="60" cy="38" r="4" fill="#4A2A14"/><circle cx="56" cy="62" r="4" fill="#4A2A14"/><circle cx="36" cy="64" r="4" fill="#4A2A14"/><circle cx="68" cy="54" r="3" fill="#4A2A14"/>`,
]
const sp = (x: number, y: number, r: number, f: string) => `<path d="M${x} ${y - r}Q${x + r / 5} ${y - r / 5} ${x + r} ${y}Q${x + r / 5} ${y + r / 5} ${x} ${y + r}Q${x - r / 5} ${y + r / 5} ${x - r} ${y}Q${x - r / 5} ${y - r / 5} ${x} ${y - r}Z" fill="${f}"/>`
const pts = '6,34 94,34 98,38 94,42 98,46 94,50 98,54 94,58 98,62 94,66 6,66 2,62 6,58 2,54 6,50 2,46 6,42 2,38'
const tape = (fill: string, deco: string) => `<clipPath id="t"><polygon points="${pts}"/></clipPath><polygon points="${pts}" fill="${fill}" opacity=".88"/><g clip-path="url(#t)">${deco}</g>`
const dots = (f: string, r = 3) => Array.from({ length: 12 }, (_, i) => `<circle cx="${12 + i * 7.4}" cy="${i % 2 ? 42 : 58}" r="${r}" fill="${f}"/>`).join('')
const stripes = (f: string, w = 7) => `<path d="M-10 70L20 30M10 70L40 30M30 70L60 30M50 70L80 30M70 70L100 30M90 70L120 30" stroke="${f}" stroke-width="${w}"/>`
const dust = (f: string, n: number, seed: number) => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; return Array.from({ length: n }, () => `<circle cx="${6 + r() * 88}" cy="${6 + r() * 88}" r="${0.8 + r() * 2.4}" fill="${f}"/>`).join('') }
const washi = [
  tape(R, stripes(C)), tape(G, dots(Y)), tape(C, dots(R)), tape(Y, sp(20, 50, 8, '#fff') + sp(45, 44, 6, '#fff') + sp(65, 56, 9, '#fff') + sp(85, 46, 6, '#fff')),
  tape('#7E1F27', `<path d="M0 44H100M0 58H100M28 30V70M58 30V70M84 30V70" stroke="${K}" stroke-width="5" opacity=".5"/>`), tape('#16243A', dots(C, 2.2)), tape(K, stripes(Y, 4)),
  sp(30, 30, 14, Y) + sp(68, 24, 9, Y) + sp(72, 66, 16, Y) + sp(28, 72, 8, C) + sp(50, 50, 6, Y),
  sp(26, 28, 12, '#DCE8F2') + sp(70, 30, 8, C) + sp(66, 70, 15, '#DCE8F2') + sp(30, 72, 9, C) + sp(50, 50, 5, C),
  sp(14, 80, 8, Y) + sp(32, 62, 6, C) + sp(50, 48, 10, Y) + sp(70, 32, 6, C) + sp(86, 18, 8, Y),
  dust(Y, 18, 3) + dust(C, 14, 5) + dust(R, 8, 9), dust('#fff', 40, 11),
]
export const GROUPS = [
  { name: 'Christmas', svgs: christmas, emoji: ['🎄', '🎁', '🔔', '🦌', '⛄', '❄️', '🌟', '🎅', '🤶', '🧝', '🕯️', '🧦'] },
  { name: 'Funny', svgs: funny, emoji: ['😎', '🤪', '🥶', '😴', '🙃', '😇', '🙄', '🤭', '💅', '🫠'] },
  { name: 'New Year', svgs: newyear, emoji: ['🎆', '🎇', '🥂', '🍾', '🎉', '🎊', '🪩', '🕛', '✨', '🥳'] },
  { name: 'Cozy', svgs: cozy, emoji: ['☕', '🍫', '🧣', '🧤', '🍪', '🥛', '🛷', '🧸', '📚', '💖'] },
  { name: 'Washi & Glitter', svgs: washi, emoji: [] as string[], plain: true },
]
