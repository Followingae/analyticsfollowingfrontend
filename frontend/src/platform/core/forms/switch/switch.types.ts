import type { ControlProps } from '@/platform/core/forms/field'

/** Something that is on or off and changes the moment it is pressed. Anything that waits for a Save is a checkbox.
 *  A role that may not change it reads "On" or "Off". */
export interface SwitchProps extends Omit<ControlProps<boolean>, 'label'> {
  label: string
  description?: string
  /** sm: in a menu. */
  size?: 'md' | 'sm'
  /** The label is not drawn, only read out: a column of switches under one heading. */
  bare?: boolean
  /** The pressed label while the change is saved. */
  working?: string | false
}
