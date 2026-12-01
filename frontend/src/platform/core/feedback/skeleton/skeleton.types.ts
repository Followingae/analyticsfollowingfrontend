import type { AvatarSize } from '@/platform/core/data/avatar'
import type { FigureSize } from '@/platform/core/data/figure'

/** The shape of the real thing at its final size, so nothing jumps when the content takes its place. Shown only after 150 ms and then held for
 *  300 ms; the sweep stands still above a figure and under calm motion. Each component and template composes its own from these. */
export type SkeletonProps =
  /** Lines of text at the line height of their step: 100, 92 and 64 percent wide. */
  | { shape: 'text'; lines?: 1 | 2 | 3; step?: 'title' | 'heading' | 'body' | 'small' | 'caption' }
  /** Four digits wide. */
  | { shape: 'figure'; size?: FigureSize }
  | { shape: 'avatar'; size?: AvatarSize; square?: boolean }
  /** A 3:4 block with two short bars at its foot. */
  | { shape: 'tile' }
  /** A list row's own layout. */
  | { shape: 'row'; lines?: 1 | 2; leading?: boolean; count?: number }
  /** The head as text and rows of the real widths. columns: grid tracks. */
  | { shape: 'table'; columns: readonly string[]; rows?: number }
  /** Columns of a chart at fixed, varied heights. */
  | { shape: 'columns'; height?: 96 | 160 | 240; count?: number }
  /** A record header's layout. */
  | { shape: 'header' }
  /** A control: a button, a field, a chip. */
  | { shape: 'control'; size?: 'chip' | 'button' | 'field' }
