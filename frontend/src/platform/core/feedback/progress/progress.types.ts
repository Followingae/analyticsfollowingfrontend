interface Named { /** What is going on: "Exporting creators". */ label: string }
/** Something long with a count: a 4px track. done turns good for a moment, failed turns bad and says where it stopped. Announced at quarters. */
interface Bar extends Named {
  form?: 'bar'
  value: number
  max: number
  state?: 'running' | 'paused' | 'done' | 'failed'
  /** What stands beside it: "120 of 400", or the percentage. */
  say?: 'count' | 'percent' | 'nothing'
}
/** Something long without a count. */
interface Unknown extends Named { form: 'indeterminate' }
/** The 2px line under the top bar while a page changes. */
interface Route extends Named { form: 'route'; running: boolean }
/** A known number of steps, one segment each. */
interface Steps extends Named { form: 'steps'; value: number; max: number }
export type ProgressProps = Bar | Unknown | Route | Steps
