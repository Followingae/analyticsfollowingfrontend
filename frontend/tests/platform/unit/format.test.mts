import assert from 'node:assert/strict'
import test from 'node:test'
import { change, compact, duration, exact, MINUS, moneyText, percent } from '@/platform/lib/format.pure'

test('compact: at most five characters, and what rounds up changes its unit', () => {
  const vectors = [
    [0, '0'], [940, '940'], [9_940, '9,940'], [9_999, '9,999'], [10_000, '10K'], [12_480, '12.5K'], [99_949, '99.9K'], [99_950, '100K'], [128_000, '128K'], [999_499, '999K'], [999_500, '1M'],
    [1_680_000, '1.68M'], [12_500_000, '12.5M'], [128_000_000, '128M'], [999_500_000, '1B'], [9_999.6, '10K'],
  ] as const
  for (const [n, text] of vectors) assert.equal(compact(n), text)
  assert.equal(compact(-12_480), `${MINUS}12.5K`)
  assert.equal(compact(-0.2), '0')
  for (let n = 1; n < 2_000_000_000; n = Math.ceil(n * 1.037)) assert.ok(compact(n).length <= 5, `${n} is ${compact(n)}`)
})
test('exact', () => {
  for (const [n, text] of [[0, '0'], [1_680_000, '1,680,000'], [999, '999'], [1_000, '1,000'], [12.5, '12.5'], [1_234.567, '1,234.57'], [0.999, '1']] as const) assert.equal(exact(n), text)
  assert.equal(exact(-1_200), `${MINUS}1,200`)
})
test('percent: one decimal under 10, none from 10, engagement always one', () => {
  for (const [n, text] of [[0, '0%'], [4.2, '4.2%'], [9.9, '9.9%'], [9.95, '10%'], [9.96, '10%'], [12, '12%'], [12.4, '12%'], [99.6, '100%']] as const) assert.equal(percent(n, 'share'), text)
  for (const [n, text] of [[0, '0.0%'], [4.2, '4.2%'], [12, '12.0%'], [12.34, '12.3%']] as const) assert.equal(percent(n, 'engagement'), text)
  assert.equal(percent(-3, 'share'), `${MINUS}3.0%`)
})
test('change: always its sign', () => {
  assert.equal(change(12), '+12%')
  assert.equal(change(-3), `${MINUS}3.0%`)
  assert.equal(change(0), '0%')
  assert.equal(MINUS.codePointAt(0), 0x2212)
})
test('duration', () => {
  for (const [s, text] of [[40, '40s'], [12 * 60, '12m'], [5 * 3_600, '5h'], [3 * 86_400, '3d'], [86_399, '23h'], [3 * 86_400 + 80_000, '3d']] as const) assert.equal(duration(s), text)
})
test('money in letters, for files and the bodies of invoice emails', () => {
  for (const [cents, text] of [[2_400_000, 'AED 24,000'], [1_245_050, 'AED 12,450.50'], [5, 'AED 0.05'], [0, 'AED 0'], [-100, `${MINUS}AED 1`]] as const) assert.equal(moneyText(cents), text)
})
