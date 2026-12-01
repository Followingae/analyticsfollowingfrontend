import type { ReactNode } from 'react'

/** The quiet finish of a decision. idle: the control it is given. done: the control draws in to a check disc and holds for a moment, then onGone
 *  is called and the row may leave. refused: the disc goes back to the control, which shakes once. No sound, no graphics. Under calm motion it swaps. */
export interface DoneMomentProps {
  state: 'idle' | 'done' | 'refused'
  /** What is announced when it is done: "Approved". */
  label: string
  /** After the hold: the card may leave now. */
  onGone?: () => void
  /** The control it stands in for. */
  children: ReactNode
}
