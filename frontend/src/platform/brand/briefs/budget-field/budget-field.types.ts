import type { ControlProps } from '@/platform/core/forms/field'

/** One thing a creator receives. */
export interface BarterItem { name: string; value_aed?: number | null; description?: string | null }
/** The compensation of a brief, under the names the server keeps it by. Amounts are whole dirhams and the client's own: no rate, no price of a
 *  creator and nothing a creator would be paid is in it. Every part may be missing. */
export interface BudgetAnswer {
  mode?: 'paid' | 'barter' | 'both' | null
  budget_aed?: number | null
  /** The upper end of a range. */
  budget_max_aed?: number | null
  budget_kind?: 'campaign' | 'monthly' | null
  months?: number | null
  budget_notes?: string | null
  barter_items?: readonly BarterItem[]
  fulfilment_mode?: 'delivery' | 'dine_in' | 'pickup' | null
}
/** What a client can spend and what creators get. Paid, barter or both first, then the amount with its presets, for the campaign or every month,
 *  one figure or a range, then the things that are given and how they reach creators. "25k" and "1.5m" are understood. A range that was typed the
 *  wrong way round swaps itself and says so. An item without a value is fine, and no total is drawn then. Nothing in it is required. */
export interface BudgetFieldProps extends ControlProps<BudgetAnswer> {
  /** full: the step. quick: the modes, then the presets and the amount. read: one line, in the review of a brief. */
  form?: 'full' | 'quick' | 'read'
  /** Amounts in whole dirhams that are offered with one press. */
  presets: readonly number[]
  /** Parts the helper filled and nobody has confirmed. */
  proposed?: readonly (keyof BudgetAnswer)[]
  onConfirm?: (part: keyof BudgetAnswer) => void
}
