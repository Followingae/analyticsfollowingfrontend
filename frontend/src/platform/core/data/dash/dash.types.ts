/** The one mark for "we do not know", in a table cell or a fact: a drawn bar, never a dash character, never 0, never blank.
 *  In a tile, a strip or a card an unknown value is not drawn at all. */
export interface DashProps {
  /** What is not known, as its accessible name and its tooltip: "Sell price not set". */
  what: string
}
