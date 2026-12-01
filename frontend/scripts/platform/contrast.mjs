// WCAG 2.2 AA on the tokens themselves, light and dark, hover, pressed and selected included.
import fs from 'node:fs'
import path from 'node:path'
const css = fs.readFileSync(path.resolve(import.meta.dirname, '../../src/platform/foundations/scope.css'), 'utf8')
const block = (start) => { const i = css.indexOf(start); return css.slice(css.indexOf('{', i) + 1, css.indexOf('\n}', i)) }
const vars = (text) => Object.fromEntries([...text.matchAll(/--fp-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
const light = vars(block('[data-surface], [data-fp-theme="light"] {')), dark = { ...light, ...vars(block('[data-surface]:is(.dark')) }
const lin = (L, C, H) => {
  const h = (H * Math.PI) / 180, a = C * Math.cos(h), b = C * Math.sin(h)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
}
const enc = (x) => { x = Math.min(1, Math.max(0, x)); return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055 }
const dec = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
const colour = (t, name) => {
  let v = t[name]
  for (let i = 0; i < 6 && /^var\(/.test(v); i++) v = t[v.match(/--fp-([\w-]+)/)[1]]
  const m = v.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/)
  if (!m) throw new Error(`--fp-${name}: cannot read "${v}"`)
  return { rgb: lin(+m[1], +m[2], +m[3]).map(enc), a: m[4] === undefined ? 1 : +m[4] }
}
const over = (f, b) => f.rgb.map((v, i) => v * f.a + b[i] * (1 - f.a))
const lum = (c) => { const [r, g, b] = c.map((v) => dec(Math.round(v * 255) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
let n = 0; const bad = []
const need = (theme, label, fg, bg, min) => { n++; const r = ratio(fg, bg); if (r < min) bad.push(`${theme}: ${label} ${r.toFixed(2)} is under ${min}`) }
for (const [theme, t] of [['light', light], ['dark', dark]]) {
  const on = (name) => colour(t, name).rgb, ground = (bg, layer) => (layer ? over(colour(t, layer), on(bg)) : on(bg))
  for (const bg of ['paper', 'surface', 'raised', 'overlay', 'fill']) for (const layer of ['', 'layer-hover']) for (const ink of ['ink', 'ink-2', 'ink-3']) need(theme, `${ink} on ${bg} ${layer}`, on(ink), ground(bg, layer), 4.5)
  for (const bg of ['surface', 'overlay', 'fill', 'brand-wash']) for (const layer of ['', 'layer-hover', 'layer-pressed']) for (const ink of ['ink', 'ink-2']) need(theme, `${ink} on ${bg} ${layer}`, on(ink), ground(bg, layer), 4.5)
  for (const tone of ['neutral', 'info', 'good', 'warn', 'bad']) {
    for (const layer of ['', 'layer-hover']) need(theme, `tone-${tone}-ink on its wash ${layer}`, on(`tone-${tone}-ink`), ground(`tone-${tone}-wash`, layer), 4.5)
    for (const bg of ['surface', 'paper', 'overlay', 'brand-wash']) need(theme, `tone-${tone}-ink on ${bg}`, on(`tone-${tone}-ink`), on(bg), 4.5)
    for (const bg of ['surface', 'paper']) need(theme, `tone-${tone}-dot on ${bg}`, on(`tone-${tone}-dot`), on(bg), 3)
    need(theme, `ink-3 on tone-${tone}-wash`, on('ink-3'), on(`tone-${tone}-wash`), 4.5)
  }
  for (const bg of ['surface', 'paper', 'overlay', 'raised', 'fill', 'brand-wash']) need(theme, `line-strong on ${bg}`, on('line-strong'), on(bg), 3)
  need(theme, 'on-lime on lime', on('on-lime'), on('lime'), 7)
  need(theme, 'ink-inverse on ink', on('ink-inverse'), on('ink'), 7)
  need(theme, 'ink-inverse on tone-bad-ink (destructive button)', on('ink-inverse'), on('tone-bad-ink'), 4.5)
  need(theme, 'on-lime on on-photo (chip over a photo)', on('on-lime'), on('on-photo'), 7)
  for (const bg of ['surface', 'paper', 'overlay', 'fill', 'brand-wash']) need(theme, `focus on ${bg}`, on('focus'), on(bg), 3)
  if (theme === 'light') for (const bg of ['surface', 'paper', 'fill']) need(theme, `lime edge on ${bg}`, over(colour(t, 'lime-edge'), on(bg)), on(bg), 3)
  // A white photo is the worst case. Small text is drawn at most 24% up, large figures at most 43% up.
  const white = [1, 1, 1], dk = lin(0.16, 0.01, 140).map(enc), stops = [...t['photo-scrim'].matchAll(/oklch\(0\.16 0\.01 140 \/ ([\d.]+)\) (\d+)%/g)].map((m) => [+m[2], +m[1]])
  const at = (p) => { for (let i = 1; i < stops.length; i++) if (p <= stops[i][0]) { const [p0, a0] = stops[i - 1], [p1, a1] = stops[i]; return a0 + ((a1 - a0) * (p - p0)) / (p1 - p0) } return 0 }
  for (const p of [0, 8, 16, 24]) need(theme, `small text at ${p}% over a white photo`, on('on-photo'), over({ rgb: dk, a: at(p) }, white), 4.5)
  for (const p of [30, 40, 43]) need(theme, `large figure at ${p}% over a white photo`, on('on-photo'), over({ rgb: dk, a: at(p) }, white), 3)
  need(theme, 'glyph on a photo disc over a white photo', on('on-photo'), over(colour(t, 'photo-disc'), white), 3)
  need(theme, 'small text on a photo chip over a white photo', on('on-photo'), over(colour(t, 'photo-chip'), white), 4.5)
}
console.log(`contrast: ${n} pairs, ${bad.length} under their threshold`)
for (const b of bad) console.error('  ' + b)
process.exit(bad.length ? 1 : 0)
