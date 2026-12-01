import type { ReactNode } from 'react'
import type { Presses } from '@/platform/data/act'
import type { List } from '@/platform/data/query'
import type { Notice } from '@/platform/shared/alerts/notification-item'

/** The alerts of the person who is signed in, as a sheet from the side and a page on a phone. It is open while it is mounted. Grouped by day,
 *  several alerts on one thing folded into one. For you holds what is theirs, Activity the rest. A client has one list. Opening a row marks it
 *  read and lands on the exact thing. Mark all read reaches the list that is shown and no other. When For you is clear it says so with the one
 *  calm line, and only after a read that succeeded. No amount ever stands in it. */
export interface NotificationCenterProps {
  /** brand: one list, the client's words. */
  form?: 'staff' | 'brand'
  you: List<Notice>
  /** null: a client has none. */
  activity?: List<Notice> | null
  tab: 'you' | 'activity'
  onTab: (tab: 'you' | 'activity') => void
  /** The caller marks it read and goes to what it is about. */
  onOpen: (notice: Notice) => void
  onRead: (id: string) => void
  /** Marks the shown list read. */
  onReadAll: () => void
  /** useAct().on: the pressed label and the error of marking read. */
  presses?: Presses
  /** The chip of the thing a row is about. */
  chip?: (notice: Notice) => ReactNode
  /** Where the preferences are. null: not offered. */
  prefsHref: string | null
  /** Ways on, at the foot: the Log's own view of what is new, the inbox. */
  doors?: readonly { label: string; href: string }[]
  /** No connection: what was last read is shown, and it says so. */
  offline?: boolean
  /** When For you was last read, for its calm line. */
  checkedAt: string | null
  onClose: () => void
}
export interface NotificationCenterSkeletonProps { form?: NotificationCenterProps['form'] }
