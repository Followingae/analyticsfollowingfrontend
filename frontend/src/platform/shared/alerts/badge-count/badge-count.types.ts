import type { ReactNode } from 'react'

/** How many things wait on the person, on the corner of an icon: the bell, the Log, the inbox. Drawn with CountPill. At zero there is no badge at
 *  all, and an unknown number is not drawn: a badge that never empties stops meaning anything. dot: there is news but nothing waits. */
export interface BadgeCountProps {
  /** null: not known, nothing is drawn. */
  count: number | null
  /** The word read out after the number: "waiting". */
  noun: string
  form?: 'pill' | 'dot'
  /** The icon it stands on. */
  children: ReactNode
}
/** Sets the number on the app's own icon where the device has one, and takes it away at zero and when the caller leaves. The system draws it. */
export type UseAppBadge = (count: number | null) => void
