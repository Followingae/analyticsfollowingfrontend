import type { ReactElement } from 'react'

/** One of the times that are offered: its words and the instant. */
export interface SnoozeTime { id: string; label: string; until: string }
/** When it comes back: four times with their UAE clock, and a time that is typed as people say it. What it does is said under them: it comes back
 *  unread, and a new message brings it back sooner. On live work it says who is told when it still waits. The times are the caller's, because
 *  working days are the server's. The keys 1 to 5 choose a row. */
export interface SnoozeMenuProps {
  /** What opens it. Left out: it is opened by a key and stands at the row. */
  trigger?: ReactElement
  /** Its accessible name: "Snooze Sara Haddad". */
  label: string
  times: readonly SnoozeTime[]
  /** It is live work: who is told, and when. */
  live?: boolean
  onSnooze: (until: string) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
}
