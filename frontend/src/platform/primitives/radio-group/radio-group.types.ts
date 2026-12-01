import type { ComponentProps } from 'react'

export interface RadioGroupProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'dir'> {
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  name?: string
  required?: boolean
  disabled?: boolean
  /** Which arrow keys move. Left out: all four. */
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  /** The arrow keys go round from the last option to the first. Default true. */
  loop?: boolean
  /** How the options stand: under each other, beside each other, or as cards that share a row and wrap. Default list. */
  kind?: 'list' | 'inline' | 'cards'
}
/** One option as the 18 pixel circle. Its name comes from a Label beside it. */
export interface RadioGroupItemProps extends Omit<ComponentProps<'button'>, 'value' | 'name'> {
  value: string
  required?: boolean
}
/** The centre of a chosen circle. It stands inside RadioGroupItem. */
export interface RadioGroupIndicatorProps extends ComponentProps<'span'> {
  /** Keeps it mounted while not chosen, for whoever animates it by hand. */
  forceMount?: true
}
/** One option as a card: the whole card is the radio and what stands in it is its name. For a choice that changes what follows. */
export type RadioGroupCardProps = RadioGroupItemProps
/** The disc in the top corner of a chosen card. Its child is the check. It stands inside RadioGroupCard. */
export type RadioGroupCheckProps = RadioGroupIndicatorProps
