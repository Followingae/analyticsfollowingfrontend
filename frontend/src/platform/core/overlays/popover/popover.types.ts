import type { ReactElement, ReactNode } from 'react'

/** A small surface beside what opened it: filters, a "why", a picker, a list of people. Escape and a press outside close it and the focus goes
 *  back to its opener. Never for a decision: that is a dialog. Under 48rem it is a sheet from the bottom. */
export interface PopoverProps {
  /** The one control that opens it. */
  trigger: ReactElement
  /** Its accessible name: "Filters". */
  label: string
  /** compact: a smaller inset, for menus of controls. */
  size?: 'default' | 'compact'
  side?: 'top' | 'bottom' | 'start' | 'end'
  align?: 'start' | 'center' | 'end'
  /** Left out: it opens and closes by itself. Given: the caller holds it. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** A row at its foot. Rare: what is in it applies at once. */
  foot?: ReactNode
  children: ReactNode
}
