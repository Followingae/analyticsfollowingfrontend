import type { ComponentProps, ReactNode } from 'react'

/** A list that is searched by typing and walked with the arrow keys: the command bar, a combobox, a picker. */
export interface CommandProps extends Omit<ComponentProps<'div'>, 'style' | 'defaultValue' | 'onChange'> {
  /** The name of the field for a screen reader. Never drawn. */
  label: string
  /** false: the rows are whatever the caller draws for the query, such as the answer of a server search. */
  shouldFilter?: boolean
  /** How well a row matches the query, from 0 (hidden) to 1. The caller's own, where names are folded for Arabic. */
  filter?: (value: string, search: string, keywords?: string[]) => number
  /** The highlighted row, by its value. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The arrow keys go round from the last row to the first. */
  loop?: boolean
  /** The pointer does not move the highlight: only the keys do. */
  disablePointerSelection?: boolean
}
/** The field that is typed into. It owns the query unless value is given. */
export interface CommandInputProps extends Omit<ComponentProps<'input'>, 'style' | 'value' | 'onChange' | 'type'> {
  value?: string
  onValueChange?: (search: string) => void
}
/** The rows. A listbox the field controls. */
export interface CommandListProps extends Omit<ComponentProps<'div'>, 'style'> {
  /** What the list holds, for a screen reader: "Results". */
  label: string
}
/** Drawn only when the query matches no row. */
export type CommandEmptyProps = Omit<ComponentProps<'div'>, 'style'>
/** Rows under one heading. It hides itself when none of its rows match. */
export interface CommandGroupProps extends Omit<ComponentProps<'div'>, 'style' | 'value' | 'heading'> {
  heading?: ReactNode
  /** What the group is called when its heading is not text. */
  value?: string
  /** Stays when nothing in it matches. */
  forceMount?: boolean
}
/** One row. Enter or a press chooses the highlighted one. */
export interface CommandItemProps extends Omit<ComponentProps<'div'>, 'style' | 'value' | 'onSelect'> {
  /** What the query is matched against, and what onSelect answers. Without it, the row's own text. */
  value?: string
  /** More words the query may match: an old name, a handle, the Arabic spelling. */
  keywords?: string[]
  onSelect?: (value: string) => void
  /** Seen, never highlighted, never chosen. */
  disabled?: boolean
  /** Stays whatever the query. */
  forceMount?: boolean
}
/** A line between groups. It hides itself while a query is typed. */
export interface CommandSeparatorProps extends Omit<ComponentProps<'div'>, 'style' | 'children'> { alwaysRender?: boolean }
/** Says that more rows are on their way, to a screen reader. What is drawn is its children. */
export interface CommandLoadingProps extends Omit<ComponentProps<'div'>, 'style'> {
  /** What is being waited for: "Searching creators". */
  label: string
  /** How far, from 0 to 100, when it is known. */
  progress?: number
}
