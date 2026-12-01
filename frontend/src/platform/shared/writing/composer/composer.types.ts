import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { Outcome, Press } from '@/platform/data/act'
import type { StoredFile } from '@/platform/data/ports'
import type { EntityRef } from '@/platform/lib/entity'
import type { VerbId } from '@/platform/state/verb'

/** What was written: the text as typed, the files that are stored already, and the people and records named in it. */
export interface ComposerValue { text: string; files: readonly StoredFile[]; mentions: readonly EntityRef[] }
/** The one place where something is written to a thread, a creator or a client: a card laid on the page, a text area that grows from one line,
 *  a row of tools and Send. It keeps its draft through ports.drafts, sends files through ports.upload and finds people and records through the
 *  ports. It never knows where what it sends goes: onSend answers what the press answered, and only after done, submitted and held is the field
 *  cleared. After anything else every typed character is where it was. Enter sends a comment, Ctrl+Enter whatever leaves the building. */
export interface ComposerProps {
  /** comment: under a thread. reply: to a creator. email: to a client, with a subject and recipients. edit: a comment that is changed in place. */
  form: 'comment' | 'reply' | 'email' | 'edit'
  /** Its accessible name and its placeholder: "Comment on this request". */
  label: string
  /** The verb Send presses. Its label, its pressed label and its glyph are the verb's. */
  verb: VerbId
  /** The record it writes to: its grants and its blocks. */
  row?: Allowed | null
  /** What files it takes belong to. null: none yet. */
  subject: EntityRef | null
  /** Where its draft is kept: one per thread, one per conversation. null: it keeps none. */
  place: string | null
  /** edit: what stands in it to begin with. */
  initial?: ComposerValue
  onSend: (value: ComposerValue) => Promise<Outcome>
  /** edit: leaves without saving. */
  onCancel?: () => void
  /** What useAct().on says of this place: the error of a send stands on the card, with Try again. */
  press?: Press | null
  /** The tools that are offered. Left out: files and mentions. */
  tools?: readonly ('file' | 'person' | 'record' | 'reaction')[]
  /** A line above the text: the reply window of a creator's chat. */
  above?: ReactNode
  /** Stands in place of the text area: the template picker of a chat whose window is closed. */
  instead?: ReactNode
  /** email: the subject and the recipients, above the text. */
  fields?: ReactNode
  /** The most it may hold, where the channel has a limit. A counter stands in its last tenth. */
  max?: number | null
  /** No connection. keeps: what is written is kept on this device and sent when the connection is back, and it says so. waits: nothing leaves,
   *  the text waits in the field and Send means now. */
  offline?: 'keeps' | 'waits' | null
  /** Why nothing can be written here. The sentence stands in place of the card. */
  blocked?: string | null
  /** The address that was pasted is one of ours: offered as a card under the text. */
  onUnfurl?: (href: string) => ReactNode
}
