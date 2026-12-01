import type { ReactNode } from 'react'

/** One sentence that belongs to the place it stands in: a page, a panel, a form, a sheet, a confirm. bad and warn are read out when they appear.
 *  Never more than one in a panel. */
export interface InlineAlertProps {
  tone: 'info' | 'good' | 'warn' | 'bad'
  /** One sentence. */
  children: ReactNode
  /** One thing to do about it: a press, or a link. */
  action?: { label: string; href: string } | { label: string; onPress: () => void; /** The pressed label while it runs. */ working?: string | false } | null
  /** Given: it can be put away, and stays away for this person under this key. */
  dismiss?: string
  /** banner: the whole width under the top bar, for being offline and notices to everybody. */
  form?: 'band' | 'banner'
}
