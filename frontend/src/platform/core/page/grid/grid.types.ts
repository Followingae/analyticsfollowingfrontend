import type { ReactNode } from 'react'

/** main-aside: 8 and 4 columns, the aside under the main where its box is narrow. halves, thirds, quarters: equal columns that fold by themselves.
 *  tiles: as many as fit, each at least as wide as `tile` says. Every preset answers to the width of its own box, never to the window. */
export type GridPreset = 'main-aside' | 'halves' | 'thirds' | 'quarters' | 'tiles'
export interface GridProps {
  preset: GridPreset
  /** tiles only: what stands in it. creator: 3:4 creator tiles, two a row on a phone. card: cards. figure: metric tiles. */
  tile?: 'creator' | 'card' | 'figure'
  /** The children arrive one after the other, once per screen and session. The caller asks useArrival and hands its answer over. */
  arrive?: boolean
  /** list: a ul whose children are its items. */
  as?: 'div' | 'list'
  children: ReactNode
}
