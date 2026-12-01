import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { VerbId } from '@/platform/state/verb'

interface Named { /** What the set is, for a screen reader: "Send". */ label: string }
/** Secondary buttons joined into one pill. Arrow keys move between them. */
interface Joined extends Named { form?: 'joined'; children: ReactNode }
/** One button with the other ways to do it behind a chevron. A verb the server does not grant is not listed. */
interface Split extends Named {
  form: 'split'
  /** The button that stands first. */
  children: ReactNode
  more: readonly VerbId[]
  row?: Allowed | null
  onMore: (verb: VerbId) => void
}
/** Minus, a number, plus. */
interface Quantity extends Named {
  form: 'quantity'
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
  /** Why it cannot be changed now. */
  blocked?: string | null
}
export type ButtonGroupProps = Joined | Split | Quantity
