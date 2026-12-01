import type { ComponentProps } from 'react'

export interface SwitchProps extends ComponentProps<'button'> {
  checked?: boolean
  defaultChecked?: boolean
  required?: boolean
  onCheckedChange?: (checked: boolean) => void
  /** md is 36 by 20. sm is 28 by 16, for a line of a menu. Default md. */
  size?: 'md' | 'sm'
}
/** The thumb. It stands inside Switch, takes its size from it and slides when the switch turns. */
export type SwitchThumbProps = ComponentProps<'span'>
