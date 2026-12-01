import type { ReactNode } from 'react'

export interface PanelProps {
  /** card: one object on the paper. flush: no inset, for lists and tables. quiet: no edge and no fill, for figures and charts that stand on the paper.
   *  tinted: an aside or a summary column. */
  form?: 'card' | 'flush' | 'quiet' | 'tinted'
  /** An h3 in body 600. Left out: `label` names the panel. */
  title?: string
  line?: string
  /** A key of ports.why, drawn as an (i) after the title. */
  why?: string
  /** One quiet control at the end of the title row. */
  action?: ReactNode
  /** A line and a row under the body: "See all", totals. */
  foot?: ReactNode
  /** The whole surface is a link to this address. */
  href?: string
  /** The accessible name where no title is drawn. */
  label?: string
  children: ReactNode
}
export interface PanelSkeletonProps { form?: PanelProps['form']; title?: boolean; /** Lines of text in the body. */ lines?: number }
