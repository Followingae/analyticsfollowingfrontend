import type { ReviewWindow } from '@/platform/shared/review/review-window-countdown'

/** When a review is due, as a chip with a clock and a short phrase. On time and due tomorrow are quiet. Due today takes the warn tone. Past due
 *  stays warn for a client, who never reads the word late, and is bad for the team, in working days. Paused is neutral. Its tooltip says the
 *  whole sentence: when it was sent, how many working days, what was skipped, when it is due. null: not known, nothing is drawn. */
export interface ReviewDueChipProps {
  window: ReviewWindow | null
  /** chip: the lozenge. on-photo: over a poster. text: the phrase alone, in rows. */
  form?: 'chip' | 'on-photo' | 'text'
  /** Left out: a client reads it. */
  side?: 'brand' | 'team'
  /** team: the creator's own deadline for the piece, held while the client has it. A second quiet phrase. */
  creatorClock?: 'paused' | 'running' | null
}
