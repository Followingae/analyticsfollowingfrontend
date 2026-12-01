import type { StoredFile } from '@/platform/data/ports'
import type { EntityRef } from '@/platform/lib/entity'
import type { Attachment } from '@/platform/shared/writing/attachment-tile'

/** An address the client gave: a folder, a board, a page. site: the name of where it is, as the server reads it. null: not known. */
export interface BriefLink { href: string; site: string | null }
/** The kinds that may come in, the largest one file may be, and the most links, as the server takes them. */
export interface BriefFileLimits { accept: readonly string[]; maxBytes: number; maxLinks: number }
/** What comes with a brief: files and links. A file that is too large or of the wrong kind says so on its own tile and is not sent. One that failed is
 *  tried again there. Both can be taken out until the brief is sent. With nothing in it, read draws nothing. */
export interface BriefAttachmentsProps {
  /** start: one document, the beginning of a brief. step: all of them. read: what came with it. */
  form?: 'start' | 'step' | 'read'
  /** The brief: files belong to it. */
  subject: EntityRef
  files: readonly Attachment[]
  links: readonly BriefLink[]
  limits: BriefFileLimits
  /** start: the helper reads the document and fills what it can. Without it the document is attached. */
  reads?: boolean
  /** Files that were read to fill answers, by id. */
  wasRead?: readonly string[]
  /** Left out: it is read only. */
  onAdd?: (file: StoredFile) => void
  onRemove?: (id: string) => void
  onAddLink?: (href: string) => void
  onRemoveLink?: (href: string) => void
  /** What the server refused about a link. null: nothing. */
  refusal?: string | null
}
