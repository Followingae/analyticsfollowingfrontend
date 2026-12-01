/** A creator's categories as chips: the ones we set ourselves first. Where we set none, the measured ones stand with a dashed outline and no fill,
 *  so inferred never reads as decided. Past the form's number a "+3" holds the rest. None of either: not drawn. */
export interface CategoryChipsProps {
  /** What they are, for a screen reader: "Categories". */
  label: string
  /** Set by us. */
  decided: readonly string[]
  /** Measured from their content. Drawn only where nothing was decided. */
  inferred: readonly string[]
  /** two: two chips and a count, on cards. one: one and a count, in rows. all: every one, wrapping, on the creator's page. */
  form?: 'two' | 'one' | 'all'
  /** Given: a chip is a toggle that adds its category to the filters of the list it stands on. */
  onPick?: (category: string) => void
}
