export type Pattern = 'none' | 'dots' | 'stripes' | 'stars' | 'snow' | 'plaid' | 'checks'
export interface Frame { id: string; name: string; bg: string; bg2?: string; pattern: Pattern; pat: string; border: string; ink: string; caption: string; sub: string }
const F = (id: string, name: string, bg: string, pattern: Pattern, pat: string, border: string, ink: string, caption: string, sub: string, bg2?: string): Frame =>
  ({ id, name, bg, bg2, pattern, pat, border, ink, caption, sub })
export const FRAMES: Frame[] = [
  F('cocoa', 'Cocoa Emergency', '#2B1A14', 'dots', '#6B4430', '#F4EBDD', '#F4EBDD', 'Cocoa Emergency', 'send marshmallows'),
  F('elf', 'Elf of the Month', '#1F3D2B', 'stripes', '#B8323A', '#F4EBDD', '#F4EBDD', 'Elf of the Month', 'perks: unlimited cookies'),
  F('sleigh', 'Sleigh All Day', '#B8323A', 'stars', '#E0B25C', '#F4EBDD', '#F4EBDD', 'Sleigh All Day', 'reindeer on standby', '#7E1F27'),
  F('naughty', 'Naughty-ish List', '#0E0D12', 'stars', '#E0B25C', '#E0B25C', '#E0B25C', 'Naughty-ish List', 'status: pending review'),
  F('snow', 'Snow Day Energy', '#16243A', 'snow', '#F4EBDD', '#F4EBDD', '#F4EBDD', 'Snow Day Energy', 'do not disturb', '#0E0D12'),
  F('plaid', 'Pajama Party', '#7E1F27', 'plaid', '#0E0D12', '#F4EBDD', '#F4EBDD', 'Pajama Party', 'dress code: blanket'),
  F('cookie', 'Cookie Inspector', '#D9B88F', 'dots', '#A8763E', '#3A2416', '#3A2416', 'Cookie Inspector', 'for quality control'),
  F('tinsel', 'Tinsel Trouble', '#0E0D12', 'stripes', '#E0B25C', '#E0B25C', '#F4EBDD', 'Tinsel Trouble', 'it is in the couch now', '#1F3D2B'),
  F('mild', 'Mildly Festive', '#2E4A3A', 'checks', '#1F3D2B', '#F4EBDD', '#F4EBDD', 'Mildly Festive', 'bare minimum jolly'),
  F('jolly', 'Fully Jolly', '#F4EBDD', 'dots', '#B8323A', '#B8323A', '#7E1F27', 'Fully Jolly', 'no refunds'),
  F('peek', "Don't Peek", '#C9A24B', 'stripes', '#B8323A', '#7E1F27', '#3A1014', "Don't Peek", 'open on the 25th'),
  F('mint', 'Peppermint Era', '#F4EBDD', 'stripes', '#B8323A', '#B8323A', '#7E1F27', 'Peppermint Era', 'latte included'),
  F('silent', 'Silent Night', '#0E0D12', 'none', '#000', '#F4EBDD', '#F4EBDD', 'Silent Night', '(the group chat is loud)'),
  F('snack', 'Midnight Snack', '#101A2E', 'stars', '#F4EBDD', '#F4EBDD', '#F4EBDD', 'Midnight Snack', 'fridge light only'),
  F('frost', 'Frosty Friends', '#DCE8F2', 'snow', '#FFFFFF', '#16243A', '#16243A', 'Frosty Friends', 'chill squad'),
  F('wrap', 'Gift Wrapped', '#1F3D2B', 'checks', '#2E4A3A', '#E0B25C', '#E0B25C', 'Gift Wrapped', 'no returns, only hugs'),
  // neutral, any occasion
  F('cream', 'Plain Cream', '#F4EBDD', 'none', '#000', '#0E0D12', '#0E0D12', 'Good Day', 'worth keeping'),
  F('ink', 'Classic Ink', '#0E0D12', 'none', '#000', '#F4EBDD', '#F4EBDD', 'Us, Lately', 'the good chapter'),
  F('blush', 'Soft Blush', '#F2D6D3', 'dots', '#E9B8B3', '#5A2A2E', '#5A2A2E', 'Main Characters', 'cast: us'),
]
