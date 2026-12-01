/** A time that is typed as people say it and printed back before it is saved: "tue 15", "tomorrow", "in 2 h", "2 dec". The rules are fixed and
 *  are lib/due.pure's: the same text always gives the same time, and what cannot be read says so and saves nothing. Every time is UAE wall time.
 *  At rest it is a chip with the time and how far away it is. No model reads it. */
export interface DueTimeFieldProps {
  /** Its accessible name: "Due". */
  label: string
  /** An instant. null: none set. */
  value: string | null
  /** Left out: it is read only. null: the time was taken away. */
  onChange?: (due: string | null) => void
  /** field: open, with the print-back line and four quick choices. chip: at rest, opens on a press. display: in rows, the words alone. */
  form?: 'field' | 'chip' | 'display'
  /** due: a time to come, and one that has passed is refused. past: when something was said, and one to come is refused. */
  mode?: 'due' | 'past'
  /** The clock is held while it waits on somebody else: the distance reads "paused". */
  paused?: boolean
  /** A time outside working days still alerts at once. Left out: the line under the field says when the alert will come. */
  urgent?: boolean
  /** The pressed label while the new time is saved. */
  working?: string | false
  /** What the server refused, under the field. */
  error?: string | null
}
