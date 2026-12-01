import type { ReactNode } from 'react'
import type { EntityRef } from '@/platform/lib/entity'
import type { Attachment } from '@/platform/shared/writing/attachment-tile'
import type { Owner } from '@/platform/state/define'

/** One message as it was said: who said it, as their name stood in the chat, when, and their words, untouched. */
export interface QuotedLine { id: string; sender: string | null; saidAt: string | null; text: string }
/** Somebody's own words, set apart and never retyped: a block with a rule on its leading edge, each line with its sender and time, the marks
 *  of the chat it came from drawn as such and nothing else styled, and screenshots under the text. Over eight lines it folds. Once logged a quote
 *  is not changed: a correction is a second quote. As an editor it is the strip that text is pasted into: a copied chat message is read by a
 *  fixed pattern, one or many, and anything else is kept as plain text. Neither words nor screenshots: not drawn. */
export interface QuotedOriginalProps {
  lines: readonly QuotedLine[]
  screenshots?: readonly Attachment[]
  /** full: in a peek or on a page. editor: where it is pasted. hint: a quote glyph in a row, the first line as its tooltip. */
  form?: 'full' | 'editor' | 'hint'
  /** Whose words they are, before the first line: a venue's tile, a client's. */
  mark?: ReactNode
  /** Who pasted it: a person, or the role where nobody is named. */
  pastedBy?: EntityRef | Owner | null
  /** It corrects an earlier quote: by which role and when. */
  correction?: { by: Owner; at: string } | null
  /** editor: what stands in it after a paste, a drop or a removal. */
  onChange?: (next: { lines: readonly QuotedLine[]; screenshots: readonly Attachment[] }) => void
  /** editor: the record the screenshots belong to. null: none yet. */
  subject?: EntityRef | null
  /** full: given, "Add a correction" is offered. */
  onCorrect?: () => void
}
