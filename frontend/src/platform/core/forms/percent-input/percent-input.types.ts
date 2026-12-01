import type { ControlProps } from '@/platform/core/forms/field'

/** A percentage as the number a person says: "40" is 40%, never 0.40. Arrows step by 1, Shift by 10. Empty is "not set", 0 is a value,
 *  letters are an error. A field nobody touched is never sent. */
export interface PercentInputProps extends ControlProps<number | null> {
  min?: number
  max?: number
  /** How many decimals are kept and shown. A margin has two. */
  decimals?: 0 | 1 | 2
  /** inline: bare, for a table cell. */
  form?: 'field' | 'inline'
}
