import type { ControlProps } from '@/platform/core/forms/field'
import type { IconKey } from '@/platform/icons/map'

export interface RadioOption<V extends string> { value: V; label: string; /** One line under the label. */ line?: string; /** cards only. */ icon?: IconKey; /** Why it cannot be chosen now. */ blocked?: string | null }
/** One of a few, all of them in sight. A radio group: arrows move and choose. cards: for a choice that changes what follows
 *  (the kind of an App Campaign, how a payout is made), never for a preference. */
export interface RadioProps<V extends string = string> extends Omit<ControlProps<V | null>, 'label'> {
  /** The question. */
  label: string
  options: readonly RadioOption<V>[]
  form?: 'list' | 'inline' | 'cards'
}
