import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { Act } from '@/platform/data/act'
import type { ListDef, ReadDef } from '@/platform/data/query'
import type { EntityRef, Kind } from '@/platform/lib/entity'
import type { EntryLink } from '@/platform/messaging/logging/entry-chip'
import type { Teammate } from '@/platform/messaging/logging/owner-picker'
import type { QuickSeed } from '@/platform/messaging/logging/quick-log'
import type { RecordRef } from '@/platform/messaging/logging/record-picker'
import type { Mentions } from '@/platform/messaging/threads/mention-picker'
import type { ReactionGlyph } from '@/platform/messaging/threads/reactions'

/** A thread belongs to one record: an entry, a client, a campaign, a proposal, a creator, a booking and the rest. */
export interface ThreadOf { kind: Kind; id: string }
/** A file of a comment, as the server sends it. Its address is asked for when it is opened. */
export interface ThreadFile { id: string; name: string; type: string; bytes: number; pages?: number | null | undefined; seconds?: number | null | undefined }
/** One comment, or one thing that happened to the record, with the server's own names. */
export interface ThreadMessage extends Allowed {
  id: string
  at: string
  author: Teammate | null
  /** person: it was written. rule: a change of the record told in words. note: what stood in the old field. */
  author_kind: string
  body: string
  mentions: readonly Teammate[]
  records: readonly { ref: RecordRef; expanded: boolean }[]
  files: readonly ThreadFile[]
  reactions: readonly { glyph: string; n: number; mine: boolean; who: readonly string[] }[]
  edited_at: string | null
  versions: readonly { body: string; at: string }[]
  deleted: boolean
  deleted_by: string | null
  deleted_why: string | null
  /** What a deleted comment said. Leadership's only. */
  original: string | null
  /** The entry it became. */
  entry: EntryLink | null
  mentions_me: boolean
  version: string
}
/** What is known of a thread before its lines: who has written, what is unread, what stood in the old field, what the Log says about the record, and
 *  what was asked to be decided about it. */
export interface ThreadHead {
  count: number
  unread: number
  first_unread: string | null
  following: boolean
  wrote: readonly Teammate[]
  earlier: readonly { label: string; body: string; at: string | null; by: Teammate | null; changed_on?: string | null | undefined }[]
  about: readonly EntryLink[]
  decisions: readonly { id: string; title: string; state: string; at: string }[]
  can?: Allowed['can']
  blocked?: Allowed['blocked']
}
/** A comment as the server takes it. */
export interface NewComment { kind: Kind; ref: string; body: string; mentions: readonly string[]; records: readonly { kind: Kind; id: string; expanded: boolean }[]; file_ids: readonly string[]; /** The moment of the press, with its zone. */ written_at: string }
/** What a press on a comment names. */
export interface CommentTarget { id: string; kind: Kind; ref: string }
/** What a thread can be asked and what can be done in it: definitions, so it stands on any record from one line. One that is left out is not offered. */
export interface ThreadDefs {
  of: ThreadOf
  head: ReadDef<ThreadHead>
  /** Newest first. around: the page that holds a message. day: the page of a UAE day. */
  messages: (p: { around: string | null; day: string | null }) => ListDef<ThreadMessage>
  mentions: (text: string) => ReadDef<Mentions>
  comment: Act<NewComment, unknown, 'comment'>
  edit: Act<CommentTarget & { body: string; mentions: readonly string[] }, unknown, 'editComment'>
  react: Act<CommentTarget & { glyph: ReactionGlyph; on: boolean }, unknown, 'react'>
  remove: Act<CommentTarget, unknown, 'deleteComment'>
  /** Somebody else's comment: leadership's, with a reason. */
  takeOut?: Act<CommentTarget, unknown, 'removeEntry'>
  /** Keeps a record open as a card, or folds it. */
  keepCard?: Act<CommentTarget & { record: { kind: Kind; id: string }; expanded: boolean }, unknown>
  follow?: Act<{ id: string; kind: Kind }, unknown, 'followThread'>
  leave?: Act<{ id: string; kind: Kind }, unknown, 'leaveThread'>
  /** Files a file of a comment on the record. */
  saveFile?: Act<{ id: string; file_id: string; to: { kind: Kind; id: string } }, unknown, 'saveToRecord'>
  /** What the quick log is opened with for a comment. */
  seed: (message: ThreadMessage) => QuickSeed
  /** Where its draft is kept. */
  place: string
  /** The address of one comment. */
  link: (messageId: string) => string
  /** It was open for a second: what is new of it is read. */
  seen: () => void
}
/** The thread of a record: what the team says about one thing, in one place. Flat: no answers under answers. What stood in the old field is pinned
 *  over the first comment, read only. On a creator, a proposal, a booking and an invoice the open entries that name it stand over it. Nobody has
 *  written yet: only the field, without a picture and without a word. It is the team's alone: no client, creator or public page has one. */
export interface RecordThreadProps extends ThreadDefs {
  /** For its name and its field: "Comment on this booking". */
  noun: string
  /** entry: the tab of an entry's sheet, without a header. rail: a side column. tab: a tab of a record. sheet: inside a record's sheet. */
  form?: 'entry' | 'rail' | 'tab' | 'sheet'
  /** The message a link pointed at. */
  at?: string | null
  /** The field takes the focus. */
  focus?: boolean
  onOpenEntry: (entry: EntryLink) => void
  /** A line that is a decision opens it. */
  onOpenDecision: (id: string) => void
  /** The face of a record's card, by whoever knows the kind. */
  face?: (ref: EntityRef) => ReactNode
}
export interface RecordThreadSkeletonProps { form?: RecordThreadProps['form'] }
