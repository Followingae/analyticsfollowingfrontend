import type { MoneySide } from '@/platform/core/data/money'
import type { ControlProps } from '@/platform/core/forms/field'

/** An amount as it is typed: dirhams with the sign, "12k" and "1.5m" understood, stored as fils and never as a float. Arrows step by 100,
 *  Shift by 1,000. An input of a side the viewer does not see is not mounted, so its field is not in the form at all. Empty is "not set": never 0. */
export interface MoneyInputProps extends ControlProps<number | null> {
  side: MoneySide
  /** With fils: invoices, payout lines and wherever a price is set. */
  exact?: boolean
  /** inline: bare, for a table cell. */
  form?: 'field' | 'inline'
  /** What the amount is for, after it: "per reel". */
  unit?: string
  /** Below this it is refused, and the line says why: "Sell cannot be below cost". */
  floor?: { cents: number; line: string } | null
  /** Below this it may go, and the line says what then happens: "Below the target. Goes to the founder first." */
  target?: { cents: number; line: string } | null
  /** ISO code of another currency. Left out: dirhams. */
  currency?: string
}
