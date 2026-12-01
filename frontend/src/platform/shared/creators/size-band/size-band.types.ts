import type { Owner } from '@/platform/state/define'

/** The four house bands, as the server names them. Which follower counts they hold is the server's and is never typed here. */
export type SizeBandKey = 'nano' | 'micro' | 'macro' | 'mega'
/** The band word after a ladder mark of four bars, filled up to the band. No colour. A creator who was placed by hand carries a small arrow.
 *  The band is the server's answer: nothing here works it out from a number. null: not measured, nothing is drawn. */
export interface SizeBandProps {
  band: SizeBandKey | null
  /** word: the mark and the word. mark: the mark alone, the word as its name, in dense rows. option: in a filter, with the range in caption. */
  form?: 'word' | 'mark' | 'option'
  /** For the tooltip: the exact count. */
  followers?: number | null
  /** For the tooltip and the option: the band's range as the server sent it. to null: no upper end. */
  range?: { from: number; to: number | null } | null
  /** Placed in this band by hand: above or below where the count alone would put them, and the role that did it. */
  placed?: { way: 'up' | 'down'; by: Owner } | null
}
