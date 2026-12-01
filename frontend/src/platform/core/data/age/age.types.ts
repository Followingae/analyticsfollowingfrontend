/** How long something has waited with whoever holds it now, and how late it is against what was promised. Two clocks that stay apart:
 *  a row can be two days old and four days late, and late wins the chip. Today is a word and no chip. */
export interface AgeProps {
  /** Since when it is with its present owner. null: not known, nothing is drawn. */
  since: string | null
  /** The promised time. */
  due?: string | null
  /** Days before it turns warn, then bad. From the state's own limit; 4 and 8 without one. */
  limit?: readonly [warn: number, bad: number]
  /** text: inside a sentence. */
  form?: 'chip' | 'text'
}
