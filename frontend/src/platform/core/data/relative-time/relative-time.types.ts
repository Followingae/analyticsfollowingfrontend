/** A time, always computed in the UAE whatever the device says, on the 24-hour clock, in a time element with the instant.
 *  past: now, 4m, 09:30, Yesterday 16:10, Thu 17:00, 23 Nov, 27 Nov 2025. due: Due in 40m, Due today 20:00, Due Thu 17:00, nothing once passed.
 *  day: a calendar day that never shifts. The full date is its tooltip. */
export interface RelativeTimeProps {
  /** An instant, or a bare date for `day`. null: not known. */
  at: string | null
  mode?: 'past' | 'due' | 'day'
  /** What is not known, in words, for the Dash of a cell or a fact. Left out: nothing is drawn. */
  what?: string
}
