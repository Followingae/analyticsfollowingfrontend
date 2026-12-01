import type { ReactNode } from 'react'

/** Where a thing is put: the column it goes to (null in a list that has none) and its place there, counted from 0. */
export interface SortableTarget { column: string | null; index: number }
/** Things a person puts in order, or moves between columns: by drag, by keys, and by a Move menu that every item has, each move said in plain
 *  words. The engine is loaded when a list first needs it. Nothing moves on the page until onMove's owner says so. */
export interface SortableRootProps<T extends { id: string }> {
  /** For a screen reader: "Line items". */
  label: string
  /** A board: its columns in order. Left out: one list. */
  columns?: readonly { id: string; label: string }[]
  items: readonly T[]
  /** A board: the column an item stands in. */
  columnOf?: (item: T) => string
  /** May this item be put there? Asked while it is carried, and for every line of the Move menu. */
  canDrop: (item: T, to: SortableTarget) => boolean
  onMove: (item: T, to: SortableTarget) => void
  /** The words that are read out: "Sara, moved to Guide sent, 2 of 9". of: how many stand there afterwards. */
  announce: (item: T, to: SortableTarget & { of: number }) => string
  /** The items, each a SortableItem, placed by the caller. */
  children: ReactNode
}
export interface SortableItemProps {
  id: string
  /** Its name in the Move menu and for the handle: "Sara Haddad". */
  name: string
  /** Why it cannot be moved now. */
  blocked?: string | null
  /** Draws a handle. Without one the whole item is carried. */
  handle?: boolean
  children: ReactNode | ((p: { dragging: boolean }) => ReactNode)
}
