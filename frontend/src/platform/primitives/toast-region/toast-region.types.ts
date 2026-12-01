import type { ComponentProps } from 'react'

export type ToastRegionProps = Omit<ComponentProps<'div'>, 'aria-label'> & {
  /** The name of the list, said with it: what is reported here. */
  label: string
  /** The pointer or the focus came to a receipt: whoever counts its time stops counting. */
  onPause?: () => void
  /** Neither the pointer nor the focus is on a receipt any more: the count goes on. */
  onResume?: () => void
}
export type ToastItemProps = ComponentProps<'div'> & {
  /** closed: it leaves. It stays in the list until onExited says its leaving is over. */
  state?: 'open' | 'closed'
  /** The leaving of a closed item has ended: take it out of the list now. */
  onExited?: () => void
}
