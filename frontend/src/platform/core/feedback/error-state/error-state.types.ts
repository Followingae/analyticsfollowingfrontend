import type { ReactNode } from 'react'
import type { ApiError } from '@/platform/data/http'

/** In the place of a block that could not be drawn, at its start: what is the matter, one sentence, and the one thing that can be done.
 *  Never an all-clear over a failed read, never an empty list, never a zero. The request id stands behind "Details". */
export interface ErrorStateProps {
  /** What the read failed with. Its kind picks the words: refused is "This page is not part of your role", missing is "This is not here any more",
   *  offline tries again by itself when the connection is back. Left out: `kind` says it. */
  error?: ApiError | null
  /** Where no read failed: a part that broke while it was drawn. */
  kind?: 'failed' | 'refused' | 'offline' | 'missing' | 'broken'
  /** What could not be loaded, as a noun: "the pipeline". */
  what?: string
  /** null: there is nothing to try again. */
  onRetry?: (() => void) | null
  /** block: inside a panel, a tab or a sheet. page: instead of the page, in the shell. */
  size?: 'block' | 'page'
  /** missing: where to go instead. */
  back?: { label: string; href: string } | null
}
/** The nearest one stands in for a part that breaks while it is drawn: an ErrorState with Try again, which draws that part anew, and
 *  "Something's off", which reports it. What is around it stays. */
export interface BoundaryProps {
  /** Another value starts it again: the id of the record, the tab. */
  of: string
  what?: string
  size?: 'block' | 'page'
  children: ReactNode
}
