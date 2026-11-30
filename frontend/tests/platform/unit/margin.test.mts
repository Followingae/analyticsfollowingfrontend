import assert from 'node:assert/strict'
import test from 'node:test'
import { isMargin, marginOf, marginText, priceAt, readMargin } from '@/platform/lib/margin.pure'
test('margin: the cases of the plan', () => {
  assert.equal(priceAt(2_000_000, 40), 3_333_333); assert.equal(priceAt(2_000_000, 28.57), 2_799_944); assert.equal(priceAt(2_000_000, 28.57142857), 2_800_000); assert.equal(priceAt(2_000_000, 0), 2_000_000)
  for (const m of [100, 150, -1, NaN, null]) assert.equal(priceAt(2_000_000, m), null)
  assert.equal(priceAt(null, 40), null); assert.equal(priceAt(-1, 40), null)
  assert.deepEqual(readMargin(''), { value: null, why: null }); assert.deepEqual(readMargin('0'), { value: 0, why: null }); assert.deepEqual(readMargin(' 28.57142857% '), { value: 28.57142857, why: null })
  for (const t of ['100', '150', '-1', '\u22121', 'abc', '4o', '1,5']) assert.notEqual(readMargin(t).why, null)
  assert.equal(marginText(28.57142857), '28.57%'); assert.equal(marginText(-3), '\u22123.00%'); assert.equal(marginOf(2_000_000, 3_333_333)?.toFixed(2), '40.00'); assert.equal(marginOf(1, 0), null); assert.equal(isMargin(0), true)
  for (const [cost, price, pct] of [[1_000_000, 1_300_000, 23.07692308], [400_000, 540_000, 25.92592593], [2_000_000, 2_800_000, 28.57142857], [400_000, 580_000, 31.03448276], [100_000, 150_000, 33.33333333]] as const) assert.equal(priceAt(cost, pct), price)
})
