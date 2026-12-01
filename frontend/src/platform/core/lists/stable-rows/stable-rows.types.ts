/** The rows of a list while a person reads it: the order stays, rows are updated in place, and what arrived at the top is counted, not shown,
 *  until it is asked for. Nothing ever moves under a pointer. */
export interface StableRows<R> {
  rows: readonly R[]
  /** How many arrived at the top and wait. LiveMarker says the number. */
  newer: number
  /** Takes the new rows in, at the top. */
  merge: () => void
}
/** reading: the person is not at the top of the list. At the top new rows come in at once and nothing waits. */
export type UseStableRows = <R extends { id: string }>(rows: readonly R[], reading: boolean) => StableRows<R>
