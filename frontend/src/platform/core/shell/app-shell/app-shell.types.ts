import type { ReactNode } from 'react'

/** The one frame of every team page: the menu at the side on paper, the top bar, the content in a column, the phone bar at the foot of a phone.
 *  The page never scrolls sideways. The hosts of sheets, peeks, confirms and receipts are the root's and are not drawn here. */
export interface AppShellProps {
  /** standard: menu and top bar. focus: a create flow or a workspace, without the menu. display: an office screen, nothing around the page. */
  form?: 'standard' | 'focus' | 'display'
  sidebar?: ReactNode
  topBar?: ReactNode
  /** Under the top bar, over the page: being offline, a notice to everybody. */
  banner?: ReactNode
  phoneNav?: ReactNode
  /** The menu is the narrow rail. */
  rail?: boolean
  /** The page. */
  children: ReactNode
}
