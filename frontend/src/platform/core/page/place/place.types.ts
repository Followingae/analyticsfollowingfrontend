import type { ReactNode } from 'react'

/** A child at a place inside its parent, in fractions of the parent's box (0 to 1): a pin on a frame, an event on a day, a mark on a scale.
 *  The four numbers travel as custom properties on a leaf, so nothing that changes often is written on a parent of rows.
 *  The parent is positioned by whoever draws it. */
export interface PlaceProps {
  x: number
  y: number
  /** Left out: as wide and as high as its content. */
  w?: number
  h?: number
  /** corner: x and y name its top start corner (an event). centre: its middle (a pin). */
  anchor?: 'corner' | 'centre'
  children: ReactNode
}
