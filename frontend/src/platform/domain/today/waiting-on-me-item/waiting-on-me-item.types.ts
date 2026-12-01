import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { VerbId } from '@/platform/state/verb'

/** One original thing inside a job. */
export interface WaitingPart { id: string; title: string; href: string; since: string | null; due: string | null }
/** One job that waits on the person, alone or as a group of the same kind. It holds no amount: Today has none. */
export interface WaitingJob extends RowBase {
  /** The server's word for the kind of job. One that is not known here is still drawn, with a plain glyph: nothing is dropped. */
  kind: string
  /** Verb first: "Price 8 creators". */
  title: string
  /** Where it sits: the clients or the campaigns it belongs to. */
  where: readonly EntityRef[]
  /** Up to four creators it involves. */
  faces: readonly EntityRef[]
  /** Since when the oldest part waits, and when the nearest is due. */
  since: string | null
  due: string | null
  /** The one action. null: opening it is all there is to do. */
  next: VerbId | null
  /** The exact thing it lands on. */
  href: string
  /** A grouped job: every original thing, each with its own link. */
  parts?: readonly WaitingPart[]
}
/** One line of what waits on the person: a disc with the job's glyph and the yours dot, the title that begins with its verb, where it sits,
 *  the faces, how long the oldest has waited, and one next action. A grouped job opens in place into its parts. hero: the one to three most
 *  urgent at the head of Today, larger. A press lands on the exact thing. */
export interface WaitingOnMeItemProps {
  job: WaitingJob
  form?: 'row' | 'hero'
  focused?: boolean
  onOpen?: () => void
  onVerb: (verb: VerbId) => void
  press?: Press | null
}
export interface WaitingOnMeItemSkeletonProps { form?: WaitingOnMeItemProps['form']; count?: number }
