import type { IconKey } from '@/platform/icons/map'
import type { EntityRef } from '@/platform/lib/entity'

/** One line of what somebody did: a face, one sentence, a time. The sentence is the server's, in parts: its own words, and the people and records
 *  it names, which are drawn as names. The whole line opens the exact thing. */
export interface ActivityItemProps {
  id: string
  /** null: the system, drawn as a disc with `icon`. */
  actor: EntityRef | null
  icon?: IconKey
  /** The sentence in reading order. */
  parts: readonly (string | EntityRef)[]
  at: string
  unread: boolean
  /** Where it opens. null: it opens nothing here. */
  href: string | null
  /** Marks it read. */
  onOpen?: () => void
  /** Several of one kind told as one line that opens in place: "4 creators priced". */
  group?: { people: readonly EntityRef[]; items: readonly Omit<ActivityItemProps, 'group'>[] } | null
}
export interface ActivityItemSkeletonProps { count?: number }
