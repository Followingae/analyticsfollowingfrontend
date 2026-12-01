import type { ReactNode } from 'react'

/** A part of a long form: a heading and one line about what it changes beside its fields. One form may span many sections, saved together. */
export interface FormSectionProps {
  /** The element's id: where the list of sections and an error point. */
  id: string
  title: string
  line?: string
  /** A key of ports.why: what this section changes. */
  why?: string
  /** two-column: the heading beside the fields, folding above them where its box is narrow. stacked: always above. */
  form?: 'two-column' | 'stacked'
  /** How many of its fields were changed and how many are wrong. Both 0: clean. */
  dirty?: number
  errors?: number
  /** The fields. */
  children: ReactNode
}
