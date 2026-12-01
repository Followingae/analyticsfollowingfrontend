import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { IconKey } from '@/platform/icons/map'
import type { VerbId } from '@/platform/state/verb'

/** One row under a thumb. A pull to one side shows one action, to the other the second: two at most, and the same two stand in the row's menu,
 *  so a swipe is never the only way. The page still scrolls up and down under it. With a pointer it does nothing. */
export interface SwipeProps {
  /** Shown by a pull towards the end of the line. A verb the server does not grant is not there. */
  start?: VerbId | null
  /** Shown by a pull towards its start. */
  end?: VerbId | null
  /** In place of end: a pull that opens something in place and changes nothing, such as the states of a row. */
  opens?: { label: string; icon: IconKey; run: () => void } | null
  row?: Allowed | null
  onVerb: (verb: VerbId) => void
  /** The row. */
  children: ReactNode
}
