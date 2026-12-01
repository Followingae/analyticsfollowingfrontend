import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { Channel } from '@/platform/icons/marks'
import type { EntityRef } from '@/platform/lib/entity'
import type { AgentName } from '@/platform/messaging/inbox/agent-mark'
import type { LoggedAs } from '@/platform/messaging/logging/entry-chip'
import type { EarlierVersion } from '@/platform/messaging/threads/edited-mark'
import type { Deleted } from '@/platform/messaging/threads/deleted-mark'
import type { Reaction } from '@/platform/messaging/threads/reactions'
import type { UnfurledRecord } from '@/platform/messaging/threads/record-unfurl'
import type { QuotedLine } from '@/platform/shared/writing/quoted-original'
import type { Attachment } from '@/platform/shared/writing/attachment-tile'

/** Who a line is by. A creator is round, a client a rounded square, an agent has its own mark, the system a disc. */
export type Author = { is: 'person' | 'creator' | 'client'; ref: EntityRef } | { is: 'agent'; agent: AgentName } | { is: 'gone'; name: string } | { is: 'system' }
/** How far a message that left us has come. waits: it leaves when quiet hours end, at goesAt. failed and unsure say why in plain words. */
export interface Delivery { state: 'sending' | 'waits' | 'sent' | 'delivered' | 'read' | 'failed' | 'unsure' | 'held' | 'not_tracked'; at: string | null; why: string; goesAt: string | null }
/** One line of a thread or a conversation, as the stream draws it. Whoever reads it from the server makes it: a thread from its comments, a
 *  conversation from its messages. Everything a person typed keeps its own direction. */
export interface Message extends Allowed {
  id: string
  at: string
  author: Author
  /** What was typed. null: there is none, or it is not this reader's: hidden then says so in a sentence. */
  body: string | null
  hidden: string | null
  /** The way it travelled, where that is not the thread itself. push: an alert of the creator's app. */
  origin: Channel | null
  mentions: readonly EntityRef[]
  records: readonly UnfurledRecord[]
  files: readonly Attachment[]
  reactions: readonly Reaction[]
  /** The creator answered this line with a sign, shown as they sent it. */
  answered: string | null
  edited: { at: string; versions: readonly EarlierVersion[] } | null
  deleted: Deleted | null
  /** It names the person who reads it. */
  mentionsMe: boolean
  /** The entry it became. */
  logged: LoggedAs | null
  delivery: Delivery | null
  /** The line it answers. */
  replyTo: QuotedLine | null
  /** Under the body in words: "Drafted by CampaignManager, sent by Talent". */
  caption: string | null
  /** Written without a connection: it waits on this device, and a clock stands where its time would. */
  waiting: boolean
}
/** One line: the author's mark, the name and the time, and what was said, flat on the page and never in a bubble. A row that follows another of the
 *  same person within five minutes has neither mark nor name, and its time shows in the gutter. Over twelve lines it folds to eight. Hover, focus and
 *  a long press bring up what can be done with it. A line that did not arrive says why in plain words, with one way to write it again, and nothing
 *  is ever sent again by itself. */
export interface MessageRowProps {
  message: Message
  /** It follows a row of the same author: no mark and no name. */
  follows?: boolean
  /** comment: in a thread. creator, email, note and agent: in a conversation. A note is read by the team alone. */
  form?: 'comment' | 'creator' | 'email' | 'note' | 'agent'
  /** note: whom it is also for. */
  noteFor?: string | null
  /** In place of the body: an email card, a template in its frame, a place. */
  children?: ReactNode
  /** What can be done with it: the bar that stands over it on hover and focus. */
  actions?: ReactNode
  /** A link pointed at it: a ring that fades. */
  landed?: boolean
  focused?: boolean
  /** It is changed in place: the field stands where the body was. */
  editing?: ReactNode
  /** What it names opens in place. */
  onOpenEntry?: (entry: LoggedAs) => void
  onReact?: (glyph: Reaction['glyph'], on: boolean) => void
  /** A failed line: its words go back into the field. Left out: not offered. */
  onWriteAgain?: () => void
  press?: Press | null
}
export interface MessageRowSkeletonProps { count?: number }
