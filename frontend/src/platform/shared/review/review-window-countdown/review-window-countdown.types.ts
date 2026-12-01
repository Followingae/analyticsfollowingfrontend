import type { Owner } from '@/platform/state/define'

/** A review window as the server counts it: in UAE working days, the day it was sent not counted, ending at the hour the server says on its last
 *  working day, holidays skipped. Nothing here counts days: the browser has no list of holidays. */
export interface ReviewWindow {
  sentAt: string
  due: string
  /** Working days the window has. */
  days: number
  /** Working days that have passed. */
  passed: number
  /** running, the last day, past due, or held. The words for a client never say late. */
  phase: 'running' | 'tomorrow' | 'today' | 'past' | 'paused'
  /** Working days it is past due. null: it is not. */
  lateBy: number | null
  /** Holidays the count stepped over, and before which day of the window each fell. */
  skipped: readonly { name: string; before: number }[]
  /** Who holds the clock and why. The role and the reason are the team's to read. */
  paused: { by: Owner | null; why: string | null } | null
}
/** A review window drawn as its working days: one segment a day, the passed ones filled, today half, a tick where a holiday was skipped, a line
 *  above with the days left and one under it with when it is due. Calm by design: no seconds, no pulse, and for a client no bad tone and never
 *  the word late. null: not known, nothing is drawn. */
export interface ReviewWindowCountdownProps {
  window: ReviewWindow | null
  /** full: in the context column. compact: a short bar and one line, in a queue's header. preview: a sample that is sent now, in settings. */
  form?: 'full' | 'compact' | 'preview'
  /** Left out: a client reads it. team: the team reads it, with who paused it and why, and late is said plainly. */
  side?: 'brand' | 'team'
}
