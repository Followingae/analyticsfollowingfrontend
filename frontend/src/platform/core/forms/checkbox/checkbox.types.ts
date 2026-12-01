import type { ControlProps } from '@/platform/core/forms/field'

/** A tick that waits for a Save, a row that is chosen, an option of a multi-select. Its label is part of what can be pressed. */
export interface CheckboxProps extends Omit<ControlProps<boolean | 'some'>, 'label'> {
  label: string
  description?: string
  /** row: in a table, where its label is only read out and its target is the whole cell. */
  form?: 'field' | 'row'
}
