import type { ReactNode } from 'react'

/** Parts of one thing inside a panel, a sheet or a dialog: a tablist, arrows move. Tabs that are addresses of a record are RecordTabs. */
export interface TabsProps {
  /** For a screen reader: "Parts of the booking". */
  label: string
  /** Three at most in a sheet. A body is drawn when its tab is first opened. */
  tabs: readonly { id: string; label: string; /** A fact. null: not known, not drawn. */ count?: number | null; body: () => ReactNode }[]
  value: string
  onChange: (id: string) => void
}
