/** The minus of every figure and amount. A hyphen is shorter than the digits beside it. */
export const MINUS = '\u2212'

const grouped = (whole: number): string => String(whole).replace(/\B(?=(?:\d{3})+$)/g, ',')
const signed = (n: number, text: string): string => (n < 0 && /[1-9]/.test(text) ? `${MINUS}${text}` : text)
/** Half up on the decimal digits a person sees, so 9.95 is 10.0 although its binary value is a little under it. */
const fixed = (n: number, places: number): string => { const by = 10 ** places; return (Math.round(Number((n * by).toPrecision(15))) / by).toFixed(places) }

/** At most five characters. Whole with a thousands comma under 10,000, then three digits that count: 12.5K, 128K, 1.68M. */
export function compact(n: number): string {
  const a = Math.round(Math.abs(n))
  if (a < 10_000) return signed(n, grouped(a))
  const step = 10 ** (String(a).length - 3), v = Math.round(a / step) * step
  const [unit, mark] = v < 1_000_000 ? ([1_000, 'K'] as const) : v < 1_000_000_000 ? ([1_000_000, 'M'] as const) : ([1_000_000_000, 'B'] as const)
  return signed(n, `${v / unit}${mark}`)
}
/** Every digit: 1,680,000. A part after the point stays, two places at most. */
export function exact(n: number): string {
  const [whole = '0', part] = String(Number(fixed(Math.abs(n), 2))).split('.')
  return signed(n, part === undefined ? grouped(Number(whole)) : `${grouped(Number(whole))}.${part}`)
}
/** A share has one decimal under 10 and none from 10. Engagement always has one, because its whole range is small. */
export function percent(n: number, kind: 'share' | 'engagement'): string {
  const a = Math.abs(n), one = fixed(a, 1)
  if (kind === 'share' && a === 0) return '0%'
  return signed(n, `${kind === 'engagement' || Number(one) < 10 ? one : fixed(a, 0)}%`)
}
/** A change always carries its sign, and no change carries none. */
export const change = (n: number): string => (n > 0 ? `+${percent(n, 'share')}` : percent(n, 'share'))
/** Seconds as the largest whole unit: 3d, 5h, 12m, 40s. */
export function duration(seconds: number): string {
  const s = Math.round(Math.abs(seconds))
  return signed(seconds, s < 60 ? `${s}s` : s < 3_600 ? `${Math.floor(s / 60)}m` : s < 86_400 ? `${Math.floor(s / 3_600)}h` : `${Math.floor(s / 86_400)}d`)
}
/** An amount for a medium that cannot draw the Dirham sign: an export and the body of an invoice or payment email, and nowhere else. */
export function moneyText(cents: number): string {
  const a = Math.round(Math.abs(cents)), part = a % 100
  return `${cents < 0 && a > 0 ? MINUS : ''}AED ${grouped(Math.floor(a / 100))}${part === 0 ? '' : `.${String(part).padStart(2, '0')}`}`
}
