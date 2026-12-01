/** The share of the whole that is done, from 0 to 1. Null when nobody can count it: no value, a value that is no number, a whole that is not above zero.
 *  More than the whole is the whole, less than nothing is nothing. */
export function shareOf(value: number | null, max: number): number | null {
  if (value === null || !Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return null
  return Math.min(1, Math.max(0, value / max))
}
/** A share as the fill takes it: a percentage with at most two decimals. */
export const fillOf = (share: number): string => `${Math.round(share * 10_000) / 100}%`
