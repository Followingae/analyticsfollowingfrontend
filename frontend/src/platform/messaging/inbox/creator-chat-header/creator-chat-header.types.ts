import type { ReactNode } from 'react'
import type { Press } from '@/platform/data/act'
import type { Read, ReadDef } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { ConversationRow } from '@/platform/messaging/inbox/conversation-list-item'
import type { ReplyWindow } from '@/platform/messaging/inbox/window-state'
import type { Owners, Teammate } from '@/platform/messaging/logging/owner-picker'

/** What the head of a conversation knows. It holds no phone number. */
export interface ConversationHead { row: ConversationRow; windows: readonly ReplyWindow[]; /** A number nobody knows: where it belongs can be said. */ place: boolean }
/** The head of one conversation: the face, the name, the handle and what it is about, then who answers, how long may still be written, the reply clock
 *  while live work waits, who holds it, search and the record beside it. Nobody holds it: a dashed circle and "Take it". It stands at once from the
 *  row that opened it. A client's thread has neither a window nor an agent. The phone number never stands here. */
export interface CreatorChatHeaderProps {
  read: Read<ConversationHead>
  owners: (text: string) => ReadDef<Owners>
  onOwner: (person: Teammate | null) => void
  onVerb: (verb: 'handBack' | 'takeOver') => void
  press?: Press | null
  /** In place of the agent's pill, where the agent has a bar of its own. */
  agent?: ReactNode
  /** A client's thread: who looks after them. */
  manager?: EntityRef | null
  /** Colleagues who have it open. */
  here?: readonly EntityRef[]
  /** The search of this conversation is open, and what was typed. null: closed. */
  search: string | null
  onSearch: (text: string | null) => void
  found?: number | null
  /** The record stands beside it. null: there is none. */
  record: boolean | null
  onRecord: () => void
  /** A number nobody knows: says where it belongs. */
  onPlace?: () => void
  /** On a phone: back to the list. */
  onBack?: () => void
}
export interface CreatorChatHeaderSkeletonProps { seed?: Partial<ConversationRow> | null }
