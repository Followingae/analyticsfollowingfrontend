import type { ReactNode } from 'react'
import type { EntityRef } from '@/platform/lib/entity'

/** One line of a short list: a mark, a title, a meta line, something at its end. Its title is a real link stretched over the row, and its actions
 *  stand above that as siblings: never a button inside a button. A memo: it takes plain values and stable callbacks. */
export interface ListRowProps {
  /** data-row-id: what a test and the keys find it by. */
  id: string
  /** Where it opens. null: it opens nothing. */
  href: string | null
  /** A plain press on the link, where it opens a sheet: the address is still its own. */
  onOpen?: () => void
  /** A face, a tile, a disc or a status dot. */
  leading?: ReactNode
  title: ReactNode
  meta?: ReactNode
  /** Meta may run to two lines: previews. */
  lines?: 1 | 2
  /** A figure, an amount, an age, a chip or a time. */
  trailing?: ReactNode
  /** Two buttons at most, and only on queues. */
  actions?: ReactNode
  /** The row menu. */
  menu?: ReactNode
  unread?: boolean
  /** null: it cannot be chosen. */
  selected?: boolean | null
  /** range: Shift was held. */
  onSelect?: (on: boolean, range: boolean) => void
  /** The keyboard is on it. */
  focused?: boolean
  /** Space opens this record's peek. */
  peek?: EntityRef
}
export interface ListRowSkeletonProps { lines?: 1 | 2; leading?: boolean; count?: number }
