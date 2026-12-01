import type { ComponentProps, ReactNode } from 'react'

/** A place in a list. list: the id of its SortableList. index: from 0. count: how many stand in that list with the moved thing in it. */
export interface SortablePlace { list: string; index: number; count: number }
/** One thing on its way: where it started and where it would land now. */
export interface SortableMove { id: string; from: SortablePlace; to: SortablePlace }
/** Every sentence a person hears while moving something. The engine has no words of its own: ids in, a sentence out. */
export interface SortableWords {
  /** Read when a handle takes the focus: how to pick up, move, put down and give up with the keyboard. */
  instructions: string
  /** What a handle is, read after its name where a button would be read as a button. */
  role: string
  lifted: (id: string, at: SortablePlace) => string
  /** It stands over a place it may take. */
  over: (move: SortableMove) => string
  /** It stands over a place canDrop refuses. Left out: nothing is said there. */
  refused?: (move: SortableMove) => string
  dropped: (move: SortableMove) => string
  /** Given up, put down where it started, or put down where it may not go. */
  cancelled: (id: string, at: SortablePlace) => string
}
/** pointer: a mouse or a pen, after a few pixels. touch: a finger held still for a moment, so a list still scrolls. keys: Space or Enter on a handle, arrows, Space, Escape. */
export type SortableSensor = 'pointer' | 'touch' | 'keys'
export interface SortableRootProps {
  announce: SortableWords
  /** Asked while a thing travels and once more before it lands. false: the list is marked as refusing, nothing lands there and onMove is not called. */
  canDrop?: (move: SortableMove) => boolean
  /** Called once, when a thing lands somewhere else than it started. The lists are the caller's: nothing changes place until they do. */
  onMove: (move: SortableMove) => void
  /** A thing was picked up. With onSettle, for whoever must know that a drag is on: a sheet that Escape would close. */
  onLift?: (id: string) => void
  /** It was put down or given up, whatever came of it. */
  onSettle?: () => void
  /** All three when left out. */
  sensors?: readonly SortableSensor[]
  /** What follows the pointer, drawn above everything. With it the item stays in its list as the mark of where it lands; without it the item itself travels. */
  overlay?: (id: string) => ReactNode
  children: ReactNode
}
/** One list of things that can change place: a column, a row or a grid. Several of them under one root are lanes.
 *  data-over while the travelling thing would land here, data-refused for the whole drag when canDrop says it may not. */
export interface SortableListProps extends Omit<ComponentProps<'div'>, 'id'> {
  id: string
  /** The ids of its items in the order they are drawn. */
  items: readonly string[]
  /** How its items are laid out, which is how neighbours make room. */
  layout?: 'column' | 'row' | 'grid'
}
/** One thing in a list. data-dragging on the one that travels (or that marks its place under an overlay), data-over on the one the travelling thing stands over.
 *  style is the engine's: it carries where the item travels, and nothing else may. */
export interface SortableItemProps extends Omit<ComponentProps<'div'>, 'id' | 'style'> {
  id: string
  /** It keeps its place: it cannot be picked up, and still makes room for others. */
  disabled?: boolean
  /** handle: it is moved by the SortableHandle inside it, with pointer, finger and keys. self: the whole item is held, by pointer and finger only, and it gets
   *  no role and no tab stop, so it may hold a link; the keyboard way is then the caller's menu. */
  grip?: 'handle' | 'self'
}
/** The button an item is moved by. Its name is the caller's: it carries no text and no glyph of its own. */
export type SortableHandleProps = Omit<ComponentProps<'button'>, 'type'>
