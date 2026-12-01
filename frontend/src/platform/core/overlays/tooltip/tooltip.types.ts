import type { ReactElement, ReactNode } from 'react'

/** Stands once in a root. delay: until the first one opens. skip: within this after one has closed the next opens at once. Both in milliseconds. */
export interface TooltipProviderProps { delay: number; skip: number; children: ReactNode }
export interface TooltipProps {
  /** One short line. null: there is nothing to say, and only the child is drawn. */
  text: ReactNode
  /** The key drawn at its end. The binding itself is declared with useKeys. */
  keys?: string
  /** lines: a full date or a full name may take several. */
  kind?: 'line' | 'lines'
  side?: 'top' | 'bottom' | 'start' | 'end'
  /** The child is a mark and no control: a chip, a badge, a dot, an age. It gets no tab stop. The pointer gets the tooltip; a screen reader is read
   *  the same words as hidden text after the mark; the keyboard never opens it, so what it says also stands in the peek or on the record.
   *  Left out: the child is a control, and focus opens the tooltip as hover does. */
  mark?: boolean
  /** What it belongs to: one element that can take the focus, or with `mark` one element that cannot. */
  children: ReactElement
}
