/** The parts of a record as tabs that are addresses: links with aria-current, so Back and a refresh keep the tab and a new tab opens one.
 *  A tab that is not this person's is not in the list. What does not fit goes behind "More". On a phone the row scrolls sideways in its own box. */
export interface RecordTabsProps {
  /** For a screen reader: "Parts of Summer Launch". */
  label: string
  tabs: readonly { id: string; label: string; href: string; /** A fact. null: not known, not drawn. */ count?: number | null }[]
  /** The id of the tab that is open. */
  at: string
  /** page: up to seven, 44 high. sheet: up to three, 36 high. */
  form?: 'page' | 'sheet'
}
