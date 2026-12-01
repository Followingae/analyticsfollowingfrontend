import type { ComponentProps } from 'react'

/** Sections of one thing. A tab that is an address is a link and not this. */
export interface TabsProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'dir'> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  /** automatic: the arrow keys open the tab they reach. manual: Enter or Space opens it. Default automatic. */
  activationMode?: 'automatic' | 'manual'
}
export interface TabsListProps extends ComponentProps<'div'> {
  /** The arrow keys go round from the last tab to the first. Default true. */
  loop?: boolean
  /** panel: 36 pixels, inside a panel, a sheet or a dialog. page: 44 pixels, under the header of a page. Default panel. */
  size?: 'panel' | 'page'
}
/** One tab: its label, and a count beside it where it has one. */
export interface TabsTriggerProps extends Omit<ComponentProps<'button'>, 'value'> { value: string }
/** What one tab shows. It is mounted while its tab is the open one, or always with forceMount. */
export interface TabsContentProps extends ComponentProps<'div'> {
  value: string
  forceMount?: true
}
