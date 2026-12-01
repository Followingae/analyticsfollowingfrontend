import type { Tone } from '@/platform/state/define'

/** How far along, as an arc with the number in its middle. An unknown value is not drawn. Over the maximum the arc is full and the number is the true one. */
export interface RingProps {
  /** null: not known. */
  value: number | null
  /** Left out: the value is a percentage of 100. */
  max?: number
  /** 40 in a row, 72 in a tile, 132 once on a screen. */
  size?: 40 | 72 | 132
  caption?: string
  /** Where the ring is a health measure and not progress. */
  tone?: Tone
  /** What it measures: "delivered" reads "62% delivered". */
  label: string
}
