'use client'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useSyncExternalStore } from 'react'
import { CORE } from './glyphs.core'
import type { IconKey } from './map'

/** The only sizes there are, each on the glyph's own grid: in chips and captions, in rows, in buttons and menus, in a disc, in a large disc. */
export const ICON_PX = { glyph: 12, row: 14, default: 16, tile: 18, hero: 24 } as const
/** Matched to the words beside it: 400, 500 to 600, and a glyph that stands by itself. */
export const ICON_STROKE = { regular: 1.5, medium: 2, bold: 2.5 } as const
export type IconSize = keyof typeof ICON_PX
export type IconWeight = keyof typeof ICON_STROKE
const BOX: Readonly<Record<IconSize, string>> = { glyph: 'size-[12px]', row: 'size-[14px]', default: 'size-[16px]', tile: 'size-[18px]', hero: 'size-[24px]' }

const core: Readonly<Partial<Record<IconKey, LucideIcon>>> = CORE
let rest: Readonly<Partial<Record<IconKey, LucideIcon>>> | null = null
let asked: Promise<void> | null = null
const heard = new Set<() => void>()
const subscribe = (f: () => void): (() => void) => { heard.add(f); return () => { heard.delete(f) } }
const now = () => rest
const none = () => null
/** Reads the glyphs beyond the core set once. The shell asks for them when it stands; a glyph that is drawn earlier asks by itself. A failed read is asked for again by the next one. */
export function loadGlyphs(): Promise<void> {
  asked ??= import('./glyphs').then((m) => { rest = m.REST; heard.forEach((f) => f()) }, () => { asked = null })
  return asked
}
export interface GlyphProps { icon: IconKey; size?: IconSize; weight?: IconWeight; /** The accessible name, when no word stands beside it. Without one it is decoration. */ alone?: string }
/** One icon, named by what it means, in the colour of the text around it. It keeps its place while its picture is still on the way. */
export function Glyph({ icon, size = 'default', weight = 'regular', alone }: GlyphProps) {
  const more = useSyncExternalStore(subscribe, now, none), Icon = core[icon] ?? more?.[icon]
  useEffect(() => { if (Icon === undefined) void loadGlyphs() }, [Icon])
  return (
    <span {...(alone === undefined ? { 'aria-hidden': true } : { role: 'img', 'aria-label': alone })} className={`inline-flex shrink-0 items-center justify-center ${BOX[size]}`}>
      {Icon ? <Icon size={ICON_PX[size]} strokeWidth={ICON_STROKE[weight]} aria-hidden focusable="false" /> : null}
    </span>
  )
}
