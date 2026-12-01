import type { ReactNode, Ref } from 'react'
import type { ControlProps } from '@/platform/core/forms/field'

/** One line of text. Arabic runs right to left in place, a paste is trimmed, Enter submits a form of one field. */
export interface InputProps extends ControlProps<string> {
  /** handle: an at sign in front, lower case. phone: with the country code, +971 first. */
  type?: 'text' | 'email' | 'phone' | 'url' | 'number' | 'handle' | 'password'
  /** md: in a form. sm: in a toolbar or a table. */
  size?: 'md' | 'sm'
  /** bare: no edge, for a cell or a title that is edited in place. */
  form?: 'field' | 'bare'
  /** An example of a value. Never a label. */
  placeholder?: string
  prefix?: ReactNode
  suffix?: ReactNode
  /** warn: it may go, and something about it should be read first. */
  warn?: boolean
  /** What a browser may fill in: "name", "email", "tel". Every field about a person says it. */
  autoComplete?: string
  maxLength?: number
  ref?: Ref<HTMLInputElement>
}
