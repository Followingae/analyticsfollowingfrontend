import type { ReactNode } from 'react'

export interface SectionHeaderProps {
  title: string
  /** 2: a section of the page. 3: a part inside a panel's body. The page's one h1 is its header's. */
  level?: 2 | 3
  /** null: not known, so not drawn. */
  count?: number | null
  /** demand: work that waits, not drawn at zero. fact: a number, drawn at zero. */
  countKind?: 'demand' | 'fact'
  /** A key of ports.why, drawn as an (i). */
  why?: string
  /** One quiet control at most: a ghost button, a segmented, a search field. */
  trailing?: ReactNode
  /** The element's id, where a contents list points at it. */
  id?: string
}
