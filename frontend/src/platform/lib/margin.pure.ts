/** The share of the price that is kept: price = cost / (1 - margin / 100). Eight decimals are stored, two are shown, and a field nobody touched is never sent. */
export const isMargin = (m: number | null): m is number => m !== null && Number.isFinite(m) && m >= 0 && m < 100
/** Whole fils. null: nothing can be suggested, so nothing is. */
export const priceAt = (costCents: number | null, margin: number | null): number | null => (costCents === null || !Number.isFinite(costCents) || costCents < 0 || !isMargin(margin) ? null : Math.round(costCents / (1 - margin / 100)))
export const marginOf = (costCents: number | null, priceCents: number | null): number | null => (costCents === null || priceCents === null || priceCents <= 0 ? null : (1 - costCents / priceCents) * 100)
/** The minus sign people read and type, written by its code so this file stays plain ASCII. A hyphen is no minus in a figure. */
const MINUS = '\u2212'
export const marginText = (m: number): string => `${m < 0 ? MINUS : ''}${Math.abs(m).toFixed(2)}%`
/** What somebody typed. Empty is "not set" and 0 is a value. Letters are an error, never a 0. */
export function readMargin(typed: string): { value: number | null; why: null } | { value: null; why: string } {
  const t = typed.trim().replace(/%$/, '').trim()
  if (t === '') return { value: null, why: null }
  if (!/^\u2212?-?\d+(?:\.\d+)?$/.test(t)) return { value: null, why: 'Type a number, like 40.' }
  const n = Number(t.replace(MINUS, '-'))
  return n < 0 ? { value: null, why: 'The margin cannot be below 0.' } : n >= 100 ? { value: null, why: 'The margin has to be below 100.' } : { value: n, why: null }
}
