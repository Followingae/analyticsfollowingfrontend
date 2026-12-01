export interface CountPillProps {
  /** null: not known, so nothing is drawn: never a false zero. */
  count: number | null
  /** demand: unread or waiting, lime, not drawn at zero. fact: digits alone, drawn at zero. dot: only that there is something. */
  kind?: 'demand' | 'fact' | 'dot'
  /** The word read out after the number: "waiting", "unread". */
  noun: string
}
