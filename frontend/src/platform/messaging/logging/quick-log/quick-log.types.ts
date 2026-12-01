import type * as z from 'zod/mini'
import type { Act } from '@/platform/data/act'
import type { StoredFile } from '@/platform/data/ports'
import type { ReadDef } from '@/platform/data/query'
import type { EntityRef, Kind } from '@/platform/lib/entity'
import type { PickCampaign, PickClient } from '@/platform/messaging/logging/client-campaign-picker'
import type { EntryLink } from '@/platform/messaging/logging/entry-chip'
import type { LogKind } from '@/platform/messaging/logging/kind-picker'
import type { LogLabel } from '@/platform/messaging/logging/label-chip'
import type { LabelList } from '@/platform/messaging/logging/label-manager'
import type { Owners, Teammate } from '@/platform/messaging/logging/owner-picker'
import type { SaidChannel, SaidOn } from '@/platform/messaging/logging/source-tag'

/** Somebody's own words as they go to the server: who, as their name stood in the chat, when, and what. */
export interface SaidWords { sender: string | null; at: string | null; text: string }
/** What the quick log is opened with. Everything is optional, and there is no title: the title is typed by a person. */
export interface QuickSeed {
  kind?: LogKind
  client?: EntityRef
  campaign?: EntityRef | 'general'
  deal?: EntityRef
  owner?: Teammate
  due_at?: string
  labels?: readonly LogLabel[]
  records?: readonly EntityRef[]
  said?: Partial<SaidOn> & { channel: SaidChannel }
  quotes?: readonly SaidWords[]
  files?: readonly StoredFile[]
  /** The new entry and that one know each other. */
  follow_up_of?: EntryLink
  /** What it was raised from, so that line knows its entry. */
  from?: { kind: Kind; id: string; message: string | null }
  /** Set by the place it was opened from, and shown as fixed. */
  lock?: readonly ('client' | 'campaign')[]
}
/** A new entry as the server takes it. A field its kind does not have is not in it. */
export interface NewEntry {
  kind: LogKind
  title: string
  my_take?: string
  who?: string
  client_id: string
  /** null: General. */
  campaign_id: string | null
  deal_id?: string
  owner_id?: string
  due_at?: string
  label_ids?: readonly string[]
  records?: readonly { kind: Kind; id: string }[]
  said_on?: SaidChannel
  said_group?: string
  said_at?: string
  quotes?: readonly SaidWords[]
  file_ids?: readonly string[]
  follow_up_of?: number
  from_kind?: Kind
  from_id?: string
  from_message?: string
  /** A note or a decision that leads to one next step: it becomes a task of its own in the same press. */
  next?: { title: string; owner_id: string; due_at: string }
  /** The moment of the press, with its zone: the time that stands when it waits on the device. */
  written_at: string
}
/** The form as it is filled, before the schema has read it. Empty text and null are "not set". */
export interface QuickFields {
  kind: LogKind
  title: string
  my_take: string
  who: string
  client: EntityRef | null
  campaign: EntityRef | 'general' | null
  owner: Teammate | null
  due_at: string | null
  labels: readonly LogLabel[]
  records: readonly EntityRef[]
  said: SaidOn | null
  quotes: readonly SaidWords[]
  files: readonly StoredFile[]
  next: { title: string; owner: Teammate | null; due_at: string | null } | null
}
/** A new entry of the Log, from anywhere, in seconds. Desktop: a box near the top with the kind, the field, one row of chips (client, campaign, owner,
 *  due, labels, said on) and a strip to paste the original into. Phone: the client's tiles first, then the kind, the field, the paste, and the rest
 *  as rows, with Log over the keyboard. # names a record or a label at the caret, @ the owner. A request starts with the client's account manager
 *  as its owner and can be changed. The title stays the person's own words: nothing is copied into it, and nothing here is sorted, tagged or
 *  written by a machine. What is missing is named when Log is pressed, never by a button that cannot be. Without a connection it is kept on this
 *  device and says so. Escape keeps the draft, which is the server's. It is open while it is mounted. */
export interface QuickLogProps {
  seed: QuickSeed
  /** Reads what was filled in, or says which field is wrong. */
  schema: z.core.$ZodType<QuickFields, QuickFields>
  /** What was filled in, as the server takes it. */
  toEntry: (fields: QuickFields, seed: QuickSeed, now: number) => NewEntry
  clients: (text: string) => ReadDef<readonly PickClient[]>
  campaigns: (clientId: string) => ReadDef<readonly PickCampaign[]>
  owners: (forWhat: { client: string | null; campaign: string | null; text: string }) => ReadDef<Owners>
  labels: ReadDef<LabelList>
  /** The kinds a # may name. */
  tagged: readonly Kind[]
  log: Act<NewEntry, unknown, 'newEntry'>
  /** Where its draft is kept, one per person. */
  place: string
  /** Given, for whoever may: adds a word to the shared labels. */
  onAddLabel?: (name: string) => void
  onClose: () => void
}
export interface QuickLogSkeletonProps { form?: 'box' | 'phone' }
