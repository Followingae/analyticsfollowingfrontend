/** Where a key is bound, the nearest first. */
export const SCOPES = ['overlay', 'row', 'list', 'record', 'page', 'global'] as const
export type Scope = (typeof SCOPES)[number]
export interface Press { key: string; code: string; ctrl: boolean; shift: boolean; alt: boolean; meta: boolean; repeat: boolean; /** The focus is in a field that takes text. */ typing: boolean }
export interface Binding {
  /** "j", "Shift+x", "Ctrl+k", "Alt+ArrowUp", "?", "Space", or two letters one after the other: "g t". */
  keys: string
  /** What it does, for the list of keys and for tooltips. */
  label: string
  /** false: not handled after all, so the browser's own meaning stays. */
  run: () => boolean | void
}
interface Chord { key: string; ctrl: boolean; shift: boolean; alt: boolean; meta: boolean }

const FROM_CODE: Readonly<Record<string, string>> = { Slash: '/', Period: '.', Comma: ',', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`' }
/** The letter that was meant. On a layout without Latin letters it is read from where the key is; a question mark of any script is a question mark. */
export function keyOf(key: string, code: string): string {
  if (key === ' ' || key === 'Spacebar') return 'Space'
  if (key === '\u061f') return '?'
  if (/^[\x21-\x7e]$/.test(key)) return key.toLowerCase()
  if (Array.from(key).length > 1 && /^[A-Za-z][A-Za-z0-9]+$/.test(key)) return key
  const place = /^(?:Key([A-Z])|(?:Digit|Numpad)([0-9]))$/.exec(code)
  return place?.[1]?.toLowerCase() ?? place?.[2] ?? FROM_CODE[code] ?? key
}
const chord = (text: string): Chord => {
  const p = text === '+' ? ['+'] : text.split('+'), key = p[p.length - 1] ?? '', has = (m: string) => p.slice(0, -1).includes(m)
  return { key: key.length === 1 ? key.toLowerCase() : key, ctrl: has('Ctrl'), shift: has('Shift'), alt: has('Alt'), meta: has('Meta') }
}
const chords = (keys: string): Chord[] => keys.split(' ').map(chord)
/** A sign that needs Shift on one layout and not on another is itself, so Shift is not asked about. Letters, digits and named keys are. */
const sign = (key: string): boolean => /^[^A-Za-z0-9]$/.test(key)
const hit = (c: Chord, p: Press): boolean => c.key === keyOf(p.key, p.code) && c.ctrl === p.ctrl && c.alt === p.alt && c.meta === p.meta && (sign(c.key) || c.shift === p.shift)
/** One key pressed at once. The two parts of "g t" are the registry's. */
export const matches = (keys: string, p: Press): boolean => { const c = chords(keys), one = c[0]; return c.length === 1 && one !== undefined && hit(one, p) }

/** One spelling of a binding, so Ctrl+K and Ctrl+k are the same key. */
const same = (keys: string): string => chords(keys).map((c) => `${c.ctrl ? 'C' : ''}${c.alt ? 'A' : ''}${c.meta ? 'M' : ''}${c.shift && !sign(c.key) ? 'S' : ''}:${c.key}`).join(' ')
const all = (...keys: string[]): ReadonlySet<string> => new Set(keys.map(same))
/** What works while somebody types: the command bar, sending, saving a page form, and leaving. */
const TYPING = all('Ctrl+k', 'Ctrl+Enter', 'Ctrl+s', 'Escape')
const MOVING = all('j', 'k', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End')
/** Under an open overlay nothing else is heard. */
const THROUGH = all('Ctrl+k', 'Ctrl+z')
/** A key that is a letter, digit or sign by itself, or with Shift, which a person may switch off. */
export const single = (keys: string): boolean => chords(keys).some((c) => c.key.length === 1 && !c.ctrl && !c.alt && !c.meta)
export const allowed = (b: Pick<Binding, 'keys'>, p: Pick<Press, 'typing' | 'repeat'>, singleKeysOn: boolean): boolean =>
  (!p.typing || TYPING.has(same(b.keys))) && (!p.repeat || MOVING.has(same(b.keys))) && (singleKeysOn || !single(b.keys))

export interface Listed { scope: Scope; keys: string; label: string }
interface Layer { scope: Scope; defs: readonly Binding[] }
/** How long the first key of two is remembered. */
export const SEQUENCE_MS = 1_200

/** Every key that is bound now. Nearest scope first; inside one, what was added last. An overlay is whatever is in its scope, also with no key at all, and only the top one is heard. */
export class KeyRegistry {
  private layers: Layer[] = []
  private heard = new Set<() => void>()
  private held: { key: string; until: number } | null = null
  private listed: readonly Listed[] | null = null
  private readonly strict: boolean
  constructor(strict: boolean = process.env.NODE_ENV !== 'production') { this.strict = strict }

  /** strict: one key with two meanings in one scope throws, so it is found before a person meets it. Overlays stand on top of each other, so each is a scope of its own. */
  add(scope: Scope, defs: readonly Binding[]): () => void {
    if (this.strict) {
      const taken = new Map<string, string>()
      for (const l of scope === 'overlay' ? [] : this.layers) if (l.scope === scope) for (const d of l.defs) taken.set(same(d.keys), d.label)
      for (const d of defs) { const was = taken.get(same(d.keys)); if (was !== undefined) throw new Error(`The key ${d.keys} has two meanings in the scope ${scope}: ${was}, and ${d.label}.`); taken.set(same(d.keys), d.label) }
    }
    const layer: Layer = { scope, defs }
    this.layers.push(layer); this.changed()
    return () => { this.layers = this.layers.filter((l) => l !== layer); this.changed() }
  }
  /** Runs what the press means here and answers whether it meant anything. */
  press(p: Press, singleKeysOn: boolean = true, now: number = 0): boolean {
    const key = keyOf(p.key, p.code)
    if (/^(?:Shift|Control|Alt|Meta|AltGraph|CapsLock)$/.test(key)) return false
    const held = this.held !== null && now <= this.held.until ? this.held.key : null, defs = this.reachable().filter((d) => allowed(d, p, singleKeysOn))
    this.held = null
    if (held !== null) for (const d of defs) { const [a, b, ...more] = chords(d.keys); if (a && b && more.length === 0 && same(d.keys).split(' ')[0] === held && hit(b, p)) return d.run() !== false }
    for (const d of defs) if (matches(d.keys, p)) return d.run() !== false
    for (const d of defs) { const [a, b] = chords(d.keys); if (a && b && hit(a, p)) { this.held = { key: same(d.keys).split(' ')[0] ?? '', until: now + SEQUENCE_MS }; return true } }
    return false
  }
  /** The keys that can be pressed now, for the list of keys and for tooltips. The same answer until something is added or taken away. */
  list = (): readonly Listed[] => (this.listed ??= this.order().flatMap((l) => l.defs.map((d) => ({ scope: l.scope, keys: d.keys, label: d.label }))))
  subscribe = (f: () => void): (() => void) => { this.heard.add(f); return () => { this.heard.delete(f) } }

  private order(): Layer[] { return SCOPES.flatMap((s) => this.layers.filter((l) => l.scope === s).reverse()) }
  private reachable(): Binding[] {
    const order = this.order(), top = order.find((l) => l.scope === 'overlay')
    return top ? [...top.defs, ...order.filter((l) => l.scope !== 'overlay').flatMap((l) => l.defs.filter((d) => THROUGH.has(same(d.keys))))] : order.flatMap((l) => l.defs)
  }
  private changed(): void { this.listed = null; this.heard.forEach((f) => f()) }
}
