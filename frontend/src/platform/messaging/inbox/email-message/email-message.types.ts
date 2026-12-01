import type { Allowed } from '@/platform/access/viewer'
import type { Read, ReadDef } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { RecordRef } from '@/platform/messaging/logging/record-picker'
import type { QuickSeed } from '@/platform/messaging/logging/quick-log'
import type { LoggedAs } from '@/platform/messaging/logging/entry-chip'

/** A file of an email, as the server sends it. Its address is asked for when it is opened. why: it is not here, and the reason. */
export interface MailFile { kind: string; name: string; type: string; file_id: string | null; why: string }
/** How far an email has come, where that is known. */
export interface MailState { state: string; at: string | null; why: string; goes_at?: string | null | undefined }
/** A person an email is from or to. address: only where the server sent one: whoever may not read it has a name and a role. */
export interface MailContact { name: string; role: string | null; address: string | null; ref: EntityRef | null }
/** One email of a client as a line of a list, with the server's own names. */
export interface MailLine extends Allowed {
  id: string
  conversation_id: string | null
  /** forwarded: somebody of the team passed it on from their own mailbox. */
  direction: 'in' | 'out' | 'forwarded'
  subject: string | null
  preview: string | null
  from_name: string
  to_names: readonly string[]
  at: string
  state: MailState | null
  /** It did not arrive: its state says why. */
  bounced: boolean
  about: RecordRef | null
  attachments: number
  /** false: it held a login and is not kept here. */
  kept: boolean
  logged: LoggedAs | null
}
/** The whole of one email. */
export interface MailFull extends MailLine {
  body: string | null
  /** The quoted history, the signature and the legal foot. */
  folded: string | null
  /** The original is kept, and this reader may see it. */
  full_available: boolean
  to: readonly MailContact[]
  cc: readonly MailContact[]
  /** Only where the server sent one. */
  from_address: string | null
  files: readonly MailFile[]
  /** Who sent it, or who passed it on. */
  sent_by: EntityRef | null
  approved_by: EntityRef | null
  /** The original in the mailbox it came to. Leadership's. */
  source: EntityRef | null
}
/** A client's email inside the stream: the subject, who to whom, and the words, with the quoted history and the signature folded away. It stands at once
 *  from its line and is read when it is opened. Twelve lines show, then all of it. An address is drawn only where the server sent one. It is never
 *  known whether a client opened it. Reply goes through the field, which always asks before it sends. */
export interface EmailMessageProps {
  /** What the line knew. */
  line: MailLine
  /** Read once it is open. null: it stays a line. */
  read: Read<MailFull> | null
  open: boolean
  onOpen: (open: boolean) => void
  unread?: boolean
  onReply?: () => void
  /** What the quick log is opened with. null: not offered. */
  seed: QuickSeed | null
  onOpenEntry?: (entry: LoggedAs) => void
  link: string | null
  /** The original. Left out: not this reader's. */
  full?: () => ReadDef<{ text: string }>
  focused?: boolean
  landed?: boolean
}
/** The same email as a row of a log tab: the direction, the subject, the first line, who and when, and whether it did not arrive. */
export interface EmailRowProps { line: MailLine; onOpen: () => void; focused?: boolean }
export interface EmailMessageSkeletonProps { form?: 'card' | 'row'; count?: number }
