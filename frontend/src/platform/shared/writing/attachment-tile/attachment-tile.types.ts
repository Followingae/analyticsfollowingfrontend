import type { StoredFile } from '@/platform/data/ports'
import type { EntityRef } from '@/platform/lib/entity'

/** A file as a tile draws it. What the store knows of it beyond its name, kind and size is optional: unknown is left out and not drawn. */
export interface Attachment extends StoredFile {
  /** Documents. */
  pages?: number | null
  /** Video and sound. */
  seconds?: number | null
  /** A still of a video or the first page of a document, from our own store. */
  poster?: string | null
  /** A video that stands upright. */
  upright?: boolean
  /** Who added it. */
  by?: EntityRef | null
  /** A creator's screenshot of their insights: it carries a chip, and filing it on the booking is offered first. */
  insights?: boolean
  /** Left out: it is stored. uploading: a share from 0 to 1. failed: why, in words. */
  state?: { is: 'uploading'; share: number } | { is: 'failed'; why: string }
}
/** Files as themselves. A picture is shown, two to four as a grid, more as four with a count. A video keeps its shape and carries its length.
 *  A document is a tile with its first page, its name cut in the middle so the ending stays, and its facts. Pictures and video open large in
 *  place, with the arrows between the files of the same list. Private files are asked for again when their address has run out. No files: not drawn. */
export interface AttachmentTileProps {
  /** What they are, for a screen reader: "Files of this comment". */
  label: string
  files: readonly Attachment[]
  /** message: under a comment or a message. tray: small, in a composer, each with a way to remove it. screenshots: a row of thumbnails under a quote. */
  form?: 'message' | 'tray' | 'screenshots'
  /** tray: takes one out. While it is on its way this stops the upload. */
  onRemove?: (id: string) => void
  /** A failed one is sent again. */
  onRetry?: (id: string) => void
  /** Given: "Save to record" is offered, and first for a screenshot of insights. */
  onSave?: (id: string) => void
  /** Given: the large view has a way back to where the file was said. */
  onGoTo?: (id: string) => void
}
