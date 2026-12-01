import type { ReactNode } from 'react'
import type { PeekData } from '@/platform/data/ports'
import type { Read } from '@/platform/data/query'
import type { RecordRef } from '@/platform/messaging/logging/record-picker'

/** A record that stands in a comment, and whether its writer kept it open as a card. */
export interface UnfurledRecord { ref: RecordRef; expanded: boolean }
/** A record under a comment as a small card: its face, its name, its state and its facts, as its peek tells them, with the amounts of whoever reads it.
 *  A press opens its peek. Its writer may fold it to a chip. One the reader cannot open shows the word of its kind and no name, and that is no
 *  error. One that is gone says so. */
export interface RecordUnfurlProps {
  record: UnfurledRecord
  /** ports.peek of it. Left out: the chip alone. */
  read?: Read<PeekData | null>
  /** The face of the kind, made by whoever knows it: the creator's photo tile, the proposal's line-up. Left out: the glyph of the kind. */
  face?: ReactNode
  /** The writer's own: folds it, or opens it again. */
  onExpand?: (expanded: boolean) => void
}
export interface RecordUnfurlSkeletonProps { form?: 'card' | 'chip' }
