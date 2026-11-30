import type { IconKey } from '../icons/map'
import type { VERBS } from './verbs'

/** The least that is asked before a press. What the question holds comes from the server's card, and a card with an amount, recipients or losses is asked whatever this says. */
export type Ask = 'none' | 'routine' | 'money' | 'destructive' | 'outbound'
export interface Verb {
  label: string
  /** The pressed label while it runs. */
  working: string
  /** The receipt's past tense, and what the button morphs to. */
  done: string
  icon: IconKey
  ask: Ask
  group: 'open' | 'edit' | 'share' | 'state' | 'danger'
  /** The server's action key. null: needs no permission. This is the only place the browser names a server action. */
  act: string | null
  /** The label for a person who may only prepare it. Default: "Send for approval". */
  asked?: string
  /** The hint in menus and tooltips. The binding is the scope's (4.10). */
  key?: string
  /** The reason's label. whyNeeded: it does not go without one. */
  why?: string
  whyNeeded?: true
  undo?: true
}
export type VerbId = keyof typeof VERBS
const known = new Map<string, Verb>()
/** Each root says which verbs its pages have: the console all of them, a client's or a public page its own few, so their bundles carry no more. */
export const know = (verbs: Readonly<Record<string, Verb>>): void => { for (const [id, v] of Object.entries(verbs)) known.set(id, v) }
export const isKnown = (id: VerbId): boolean => known.has(id)
export function verbOf(id: VerbId): Verb { const v = known.get(id); if (v === undefined) throw new Error(`The verb ${id} is not known on this page.`); return v }
