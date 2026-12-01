import type { ControlProps } from '@/platform/core/forms/field'
import type { IconKey } from '@/platform/icons/map'

export interface SelectOption<V extends string> { value: V; label: string; icon?: IconKey; caption?: string; /** Why it cannot be chosen now. */ blocked?: string | null }
/** One of a few fixed choices, seven at most, without a search: a deliverable, a role, a country of a payout. Anything longer, and anything
 *  the server lists, is a Combobox. On a phone its list is a bottom sheet. */
export interface SelectProps<V extends string = string> extends ControlProps<V | null> {
  options: readonly SelectOption<V>[]
  /** What stands there while nothing is chosen: "Choose a deliverable". */
  placeholder: string
  /** inline: bare, for a table cell. */
  form?: 'field' | 'inline'
  size?: 'md' | 'sm'
}
