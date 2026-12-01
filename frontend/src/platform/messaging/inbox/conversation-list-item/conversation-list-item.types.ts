import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { Channel } from '@/platform/icons/marks'
import type { EntityRef } from '@/platform/lib/entity'
import type { AgentNow } from '@/platform/messaging/inbox/agent-status'
import type { VerbId } from '@/platform/state/verb'

/** The hour a message on live work has to be answered in. state is the server's: who was told is never worked out here. */
export interface Clock { since: string; due: string; state: 'running' | 'due_soon' | 'over' | 'duty' | 'founder'; duty_told_at: string | null; founder_told_at: string | null }
/** One conversation with a creator or a client, with the server's own names. It holds no phone number and no amount. */
export interface ConversationRow extends RowBase {
  kind: 'creator' | 'client' | 'unknown'
  name: string
  handle: string | null
  image: string | null
  /** null: a number nobody knows. */
  who: EntityRef | null
  /** Why it stands in the inbox. */
  badge: 'message' | 'client_reply' | 'given' | 'draft' | 'back'
  channel: Channel
  preview: string | null
  /** The preview is not this reader's, and why, in words. Empty: it is. */
  preview_hidden: string
  preview_by: 'creator' | 'client' | 'us' | 'agent'
  last_at: string | null
  unread: number
  muted: boolean
  has_draft: boolean
  agent_draft: boolean
  owner: EntityRef | null
  /** The owner is away: who they are. */
  owner_away: EntityRef | null
  held: EntityRef | null
  agent: AgentNow | null
  about: EntityRef | null
  campaign: EntityRef | null
  client: EntityRef | null
  clock: Clock | null
  status: string
  snoozed_until: string | null
  back_from_snooze: boolean
  /** A creator on live work has waited past their hour. */
  late: boolean
  version: string
}
/** One conversation in the rail: a mark, a name, and at its end exactly one of a count of live work, an unread dot, a pencil for a draft, or nothing.
 *  Late: a dot before the name. Muted stands quiet and has no dot. two-line: on a phone and in results, with the last line and its time. */
export interface ConversationListItemProps {
  row: ConversationRow
  form?: 'line' | 'two-line'
  href: string
  onOpen?: () => void
  /** It is the one that is open. */
  selected?: boolean
  focused?: boolean
  /** The owner's face at its end: in the lists of several people. */
  owner?: boolean
  /** On a phone, the two under a thumb. They stand in its menu as well. */
  swipe?: { start?: VerbId | null; end?: VerbId | null } | null
  onVerb?: (verb: VerbId) => void
  press?: Press | null
  menu?: ReactNode
}
export interface ConversationListItemSkeletonProps { form?: ConversationListItemProps['form']; count?: number }
