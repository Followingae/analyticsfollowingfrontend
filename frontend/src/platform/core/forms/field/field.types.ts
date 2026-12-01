export type { FieldProps } from '@/platform/core/forms/form'

/** What every control of a form signs. Inside a Field of a form the value, the change, the name, the error and the description are the form's,
 *  and none of it is passed. Outside a form the caller passes value and onChange, and a label where no Field stands around it. */
export interface ControlProps<V> {
  value?: V
  onChange?: (value: V) => void
  /** Its accessible name where no Field stands around it: a toolbar, a table cell. */
  label?: string
  /** Why it cannot be changed now. It keeps the focus and says so. Never disabled without a reason. */
  blocked?: string | null
  /** A role that may not change it reads it as text. */
  readOnly?: boolean
  /** Outside a form: the control shows that its value is refused. Inside one the Field says so. */
  invalid?: boolean
}
