import type { ReactNode } from 'react'

/** Something short that must be answered before going on: a small form, a choice. It is open while it is mounted. Focus is held inside it and goes
 *  back to what opened it. Escape and a press outside close it, unless something in it was typed and not saved: then it asks. Never a dialog on a
 *  dialog. Under 48rem it is a sheet from the bottom. Anything that sends, spends or deletes is a confirm, never this. */
export interface DialogProps {
  title: string
  line?: string
  /** sm 400, md 520, lg 720. log: 640, the quick log. */
  size?: 'sm' | 'md' | 'lg' | 'log'
  /** The actions, at its foot. The first of them is never the only lime thing twice. */
  foot?: ReactNode
  /** While a press of its own runs: it cannot be closed. */
  working?: boolean
  /** What the server refused that belongs to no field: drawn inside it, and it stays open. */
  refusal?: string | null
  onClose: () => void
  children: ReactNode
}
