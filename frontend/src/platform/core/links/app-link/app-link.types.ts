import type { ComponentProps } from 'react'

/** The only link to a page of ours: a real anchor, so a new tab and a middle click work, never prefetched, never a full reload.
 *  Every other component that goes somewhere draws this one. */
export interface AppLinkProps extends Omit<ComponentProps<'a'>, 'href' | 'style'> {
  href: string
  /** Called once when the pointer rests on it or the focus comes to it: start the reads the page behind it will need. */
  onWarm?: () => void
  /** It is the page that is open: aria-current. */
  current?: boolean
  /** Opens beside this tab: a file, a page of somebody else. */
  newTab?: boolean
  /** For the components of core that draw a link with a look of their own (a button that goes somewhere, the first cell of a row, a tab).
   *  Nothing above core passes it. */
  className?: string
}
