import type { ReactNode } from 'react'
import type { Role } from '@/platform/access/viewer'

export type Layer = 'foundations' | 'primitives' | 'core' | 'shared' | 'domain' | 'messaging' | 'brand' | 'templates' | 'screens' | 'brand-screens'
/** What the server says to a screen's story. pending: it never answers, which is the loading story. body: a whole answer, such as a 202. */
export type Answer = { data: unknown; meta?: object } | { status: number; detail: string; code?: string; current?: unknown } | { status: number; body: object } | { file: string; type: string } | 'pending' | 'offline'
export interface Story {
  render: () => ReactNode
  /** Roles whose view differs. Each is drawn and pictured as its own cell. Anything with money or actions lists them. */
  roles?: readonly Role[]
  width?: 'auto' | 'panel' | 'fill'
  /** Needs the page to itself: overlays, lists of thousands. Opened alone, pictured as a page. */
  alone?: true
  /** Exercised, never pictured. */
  noPicture?: true
  /** What the keyboard test presses from the story's first control, and what must then be true. */
  play?: readonly { press: string; expect: `${'text' | 'focus' | 'open' | 'gone'}=${string}` }[]
  /** The real client, schemas and hooks run against these, by method and path under the API root. Several are given in order, the last one again. A request with no answer fails. */
  answers?: Readonly<Record<`${'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'} /${string}`, Answer | readonly Answer[]>>
}
/** Stories every file of the layer must have. A name is waived only with a sentence. */
export const REQUIRED = {
  foundations: ['default'],
  primitives: ['default', 'disabled'],
  core: ['default', 'loading', 'long-name', 'arabic', 'no-data'],
  shared: ['default', 'loading', 'long-name', 'arabic', 'no-data', 'phone'],
  domain: ['default', 'loading', 'long-name', 'arabic', 'no-data', 'by-role'],
  messaging: ['default', 'loading', 'long-name', 'arabic', 'no-data'],
  brand: ['default', 'loading', 'error', 'long-name', 'arabic', 'phone'],
  templates: ['default', 'loading', 'error', 'offline', 'no-access', 'empty', 'one-item', 'ten-thousand', 'phone'],
  screens: ['default', 'loading', 'error', 'offline', 'empty', 'no-access'],
  'brand-screens': ['default', 'loading', 'error', 'offline', 'empty', 'phone'],
} as const satisfies Record<Layer, readonly string[]>
type Name<L extends Layer> = (typeof REQUIRED)[L][number]
type Complete<L extends Layer, W extends Name<L>> = Record<Exclude<Name<L>, W>, Story> & Record<string, Story>
export type EntryId = `${'01' | '02' | '03' | '04' | '05' | '07'}:${string}`
export interface StoryFile<L extends Layer = Layer, W extends Name<L> = Name<L>> {
  /** The folder under src/platform. Checked against the file's own path. */
  id: `${L}/${string}`
  layer: L
  /** Catalogue entries this module answers for, part:id without "c-". All 359 are covered exactly once. */
  covers: readonly EntryId[]
  stories: Complete<L, W>
  waived?: Record<W, string>
  do?: readonly string[]
  dont?: readonly string[]
  /** Also pictured compact. */
  density?: true
  /** Also drawn on these surfaces, under axe and pictured. */
  surfaces?: readonly ('review' | 'brief')[]
}
export type AnyStoryFile = { id: string; layer: Layer; covers: readonly EntryId[]; stories: Readonly<Record<string, Story>>; waived?: Readonly<Record<string, string>>; do?: readonly string[]; dont?: readonly string[]; density?: true; surfaces?: readonly ('review' | 'brief')[] }
export type Stories = Readonly<Record<string, () => Promise<{ default: AnyStoryFile }>>>
export const defineStories = <const L extends Layer, const W extends Name<L> = never>(file: StoryFile<L, W>): StoryFile<L, W> => file
