import type { ReactNode } from 'react'
import type { Ports } from '@/platform/data/ports'
import type { Modules, SheetModule } from '@/platform/shell/modules'

/** A collected sheet that was opened by its name. One that was opened by a link is in the address and not here. */
export interface OpenSheet { name: string; props: Readonly<Record<string, unknown>> }
/** The sheets of a root that are opened by name. It is made above the host that draws them, so its open can be given as ports.sheet. */
export interface Sheets {
  open: Ports['sheet']
  close: () => void
  subscribe: (f: () => void) => () => void
  /** The same object until another one is opened or it is closed. */
  shown: () => OpenSheet | null
}
/** Stands once in a root. Reads ?open=kind:id of the address and what sheets holds, and loads the module of that name. */
export interface SheetHostProps { sheets: Sheets; modules: Modules['sheets'] }
export interface RecordSheetTab { id: string; label: string; body: ReactNode }
/** It is open while it is mounted. Before it closes it asks when something inside it is marked data-fp-dirty. */
interface Frame {
  /** The accessible name, and the heading where no header is given. */
  label: string
  /** s 420, m 560, l 640, wide 880. The whole screen on a phone. */
  width?: SheetModule['width']
  header?: ReactNode
  /** The address of the full page. null: it has none. */
  href?: string | null
  foot?: ReactNode
  /** Somebody else has changed the record while it was open. Nothing is overwritten until it is asked for. */
  changed?: { line: string; onRefresh: () => void } | null
  /** j and k: the row behind it. Left out: there is no list behind it. */
  onStep?: (by: 1 | -1) => void
  onClose: () => void
}
/** Either tabs, three at most, or one body. */
export type RecordSheetProps = Frame & ({ tabs: readonly RecordSheetTab[]; children?: never } | { tabs?: never; children: ReactNode })
export interface RecordSheetSkeletonProps { width?: SheetModule['width']; tabs?: 2 | 3 | null }
