import type { ReactNode } from 'react'
import type { Press } from '@/platform/data/act'
import type { ConversationRow } from '@/platform/messaging/inbox/conversation-list-item'
import type { VerbId } from '@/platform/state/verb'

/** One thing in the inbox: the sender's mark with the badge of what happened, the headline, one line of what was said, the time, and under it the booking
 *  or the client, or the reply clock. A dot while it is unread. One that came back from a snooze says so, one on live work that is late has its time
 *  in the bad ink. Two buttons on it at most, the first two of its verbs, which are also what a thumb pulls out. A line this reader may not see is
 *  told in words. Log alerts are never in here. */
export interface InboxItemProps {
  row: ConversationRow
  href: string
  onOpen?: () => void
  /** It is open beside the list. */
  selected?: boolean
  /** null: it cannot be chosen. */
  chosen?: boolean | null
  onChoose?: (on: boolean, range: boolean) => void
  focused?: boolean
  /** The two that stand on it: done, and snooze. */
  inline: readonly [VerbId] | readonly [VerbId, VerbId]
  onVerb: (verb: VerbId) => void
  press?: Press | null
  menu?: ReactNode
  /** In the lists of several people: the owner's face. */
  owner?: boolean
  /** It is leaving: done to the end of the line, snoozed to its start. */
  leaving?: 'done' | 'snoozed' | null
}
export interface InboxItemSkeletonProps { count?: number }
