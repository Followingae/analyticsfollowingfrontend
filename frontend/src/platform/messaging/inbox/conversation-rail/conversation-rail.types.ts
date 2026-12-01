import type { ReactNode } from 'react'
import type { Presses } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { ConversationRow } from '@/platform/messaging/inbox/conversation-list-item'
import type { VerbId } from '@/platform/state/verb'

/** One list of the rail with its own answer: one that failed says so in its own place and the others stay. null: it is never this person's. */
export interface RailLane { id: string; label: string; href: string; /** What waits in it. null: not known. */ count: number | null; /** Live work waits: the count is lime. */ live?: boolean; rows: Read<readonly ConversationRow[]> | null; /** The owner's face stands on its rows. */ owner?: boolean }
/** A part of the rail under its name: creator chats, client email. */
export interface RailSection { id: string; label: string; lanes: readonly RailLane[] }
/** The left column of the inbox: the person's own line of duty, what waits on them, then the conversations in their sections. Rows move only when the
 *  pointer is not over it. Sections fold and a folded one shows its count. Nothing is begun from here: a creator's conversation begins on the creator
 *  or the booking, a client's email on the client. Between 768 and 1280 it is marks alone, on a phone a full list. */
export interface ConversationRailProps {
  /** For a screen reader: "Conversations". */
  label: string
  /** The person's face and "On duty until 17:00". Made from the duty port. */
  you: ReactNode
  /** What waits on the person, and where. */
  inbox: RailLane
  sections: readonly RailSection[]
  /** Under the sections: the desk. */
  foot?: readonly RailLane[]
  /** The conversation that is open. */
  open: string | null
  /** The lane whose list is shown. */
  at: string | null
  href: (row: ConversationRow) => string
  onOpen: (row: ConversationRow) => void
  /** In menu order. */
  verbs: readonly VerbId[]
  onVerb: (verb: VerbId, row: ConversationRow) => void
  presses?: Presses
  folded: readonly string[]
  onFold: (section: string, folded: boolean) => void
}
export interface ConversationRailSkeletonProps { rows?: number }
