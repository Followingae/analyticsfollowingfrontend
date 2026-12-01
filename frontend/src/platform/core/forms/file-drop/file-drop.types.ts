import type { ReactNode } from 'react'
import type { StoredFile } from '@/platform/data/ports'
import type { EntityRef } from '@/platform/lib/entity'

/** Where files come in: dropped, browsed for or pasted. Each one is sent through ports.upload at once, three at a time, with its own progress,
 *  retry and removal. A file of the wrong kind or size says so and is not sent. Leaving while one is on its way asks first. Nothing here sends
 *  anything to a creator or a client: that is the press of whoever attaches the file. */
export interface FileDropProps {
  /** What it takes, for its name: "Screenshots of the insights". */
  label: string
  /** zone: a field of its own. compact: a button, beside a composer. image: with thumbnails. veil: drawn over its children only while files are
   *  carried over them (a thread, the quick log, a conversation). */
  form?: 'zone' | 'compact' | 'image' | 'veil'
  /** Kinds that may come in, as a browser names them: "image/*", "application/pdf". */
  accept: readonly string[]
  /** The largest one file may be, in bytes. */
  maxBytes: number
  maxCount?: number
  /** The record the files belong to. null: none yet. */
  subject: EntityRef | null
  /** The files that are there: stored already, in the order they are shown. */
  files: readonly StoredFile[]
  onAdd: (file: StoredFile) => void
  onRemove: (id: string) => void
  /** veil: the one line over what is under it: "Drop to attach to this comment". */
  line?: string
  /** veil: what files are carried over. */
  children?: ReactNode
  /** Why nothing can be added now. */
  blocked?: string | null
}
