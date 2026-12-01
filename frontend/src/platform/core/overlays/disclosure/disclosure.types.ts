import type { ReactNode } from 'react'

/** A heading that opens what is under it: advanced options, a section of a long panel, a "why", the details of an error. */
export interface DisclosureProps {
  label: string
  /** A fact beside the label. null: not known, not drawn. */
  count?: number | null
  /** section: a heading of its level in the outline. quiet: a small text link, such as "Details". */
  form?: 'section' | 'quiet'
  level?: 2 | 3 | 4
  /** Left out: it holds its own state and starts closed, or open with `startOpen`. Given: the caller holds it. */
  open?: boolean
  startOpen?: boolean
  onToggle?: (open: boolean) => void
  children: ReactNode
}
