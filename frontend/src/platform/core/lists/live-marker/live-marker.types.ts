/** "3 new" over a list that somebody is reading: rows never arrive under a pointer. A press goes to the top and takes them in. */
export interface LiveMarkerProps {
  /** How many wait. 0: not drawn. */
  count: number
  /** new: rows that arrived. updated: the record that is open changed. */
  kind?: 'new' | 'updated'
  onMerge: () => void
  /** The pressed label while the list is read again. */
  working?: string | false
}
