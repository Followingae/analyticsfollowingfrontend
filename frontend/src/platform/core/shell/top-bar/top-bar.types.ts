import type { ReactNode } from 'react'

interface Standard {
  form?: 'standard'
  breadcrumb?: ReactNode
  /** What opens the command bar. */
  search?: ReactNode
  /** Colleagues on the record that is open. Nobody: nothing. */
  here?: ReactNode
  bell?: ReactNode
  account?: ReactNode
  /** On a phone, in place of the breadcrumb: the page's name. */
  title?: string
  /** On a phone: the page's one primary action. */
  primary?: ReactNode
}
/** A create flow or a workspace: the way back, the steps, and a way out. */
interface Focus {
  form: 'focus'
  back?: ReactNode
  steps?: ReactNode
  /** Where closing goes. A form with something typed asks first. */
  close: { label: string; href: string }
}
/** The bar over every page: 56 high, sticky, on paper, with a line under it once the page has scrolled. It never holds a page's own actions
 *  except the one primary on a phone. */
export type TopBarProps = Standard | Focus
