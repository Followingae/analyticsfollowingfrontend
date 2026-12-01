import type { ReactNode } from 'react'

/** Rows under one label: a day, a stage, an owner. The label stays under the list's top edge while its rows scroll. A group without rows is not drawn. */
export interface ListGroupProps {
  label: ReactNode
  /** null: not known, not drawn. */
  count?: number | null
  /** Given: the group folds, and the screen remembers how it was left. */
  fold?: { open: boolean; onToggle: (open: boolean) => void } | null
  /** One action for the whole group, at the end of its label. */
  action?: ReactNode
  /** The rows. */
  children: ReactNode
}
