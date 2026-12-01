import type { EntityRef } from '@/platform/lib/entity'
import type { Owner } from '@/platform/state/define'

/** One decision that was taken. */
export interface Decision {
  id: string
  at: string
  /** A person, or the role where nobody is named. */
  by: EntityRef | Owner | null
  /** A value of the approval map: approved, sent back, rejected, expired. */
  state: string | null
  /** What it was about, in reading order: its own words, and the records it names. */
  about: readonly (string | EntityRef)[]
  /** The decider's note, word for word. */
  note: string | null
  /** Where it was decided. */
  where: 'platform' | 'email_link' | 'phone' | null
  /** A later decision on the same subject took its place. */
  reversedBy: string | null
  /** The subject's own page. null: it opens nothing. */
  href: string | null
}
/** Decisions as a list with a gutter of dates: who decided, the answer as a chip from the approval map, what it was about, the note in
 *  quotation marks, and where it was decided. None: not drawn. */
export interface DecisionLogProps {
  /** For a screen reader: "Decisions on Summer Launch". */
  label: string
  decisions: readonly Decision[]
  /** list: the Decided view. section: one subject's, on its record. line: the one line a decided card folds to. */
  form?: 'list' | 'section' | 'line'
  /** Older ones that are not loaded. */
  earlier?: { count: number; loading: boolean; onLoad: () => void } | null
}
export interface DecisionLogSkeletonProps { lines?: number }
