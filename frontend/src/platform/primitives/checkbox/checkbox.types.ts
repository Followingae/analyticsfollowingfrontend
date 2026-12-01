import type { ComponentProps } from 'react'

/** indeterminate: some of what it stands for is chosen. Only whoever owns the value can say so. */
export type CheckedState = boolean | 'indeterminate'
export interface CheckboxProps extends Omit<ComponentProps<'button'>, 'checked' | 'defaultChecked'> {
  checked?: CheckedState
  defaultChecked?: CheckedState
  required?: boolean
  onCheckedChange?: (checked: CheckedState) => void
  /** row: in a table, where the area that answers a press is 40 pixels. Default box. */
  kind?: 'box' | 'row'
}
/** Drawn while checked or indeterminate. Its child is the check; the bar of indeterminate it draws itself, and hides the child then. */
export interface CheckboxIndicatorProps extends ComponentProps<'span'> {
  /** Keeps it mounted while unchecked, for whoever animates it by hand. */
  forceMount?: true
}
