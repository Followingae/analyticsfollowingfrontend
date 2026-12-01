import assert from 'node:assert/strict'
import test from 'node:test'
import { fillOf, shareOf } from '@/platform/primitives/progress/progress.pure'

test('a share of the whole', () => {
  assert.equal(shareOf(0, 100), 0)
  assert.equal(shareOf(42, 100), 0.42)
  assert.equal(shareOf(120, 400), 0.3)
  assert.equal(shareOf(400, 400), 1)
})
test('more than the whole is the whole, less than nothing is nothing', () => {
  assert.equal(shareOf(450, 400), 1)
  assert.equal(shareOf(-3, 400), 0)
})
test('what nobody can count is null, never a share', () => {
  assert.equal(shareOf(null, 100), null)
  assert.equal(shareOf(Number.NaN, 100), null)
  assert.equal(shareOf(Number.POSITIVE_INFINITY, 100), null)
  assert.equal(shareOf(5, 0), null)
  assert.equal(shareOf(5, -10), null)
  assert.equal(shareOf(5, Number.NaN), null)
})
test('the fill is a percentage with at most two decimals', () => {
  assert.equal(fillOf(0), '0%')
  assert.equal(fillOf(0.3), '30%')
  assert.equal(fillOf(1 / 3), '33.33%')
  assert.equal(fillOf(0.53), '53%')
  assert.equal(fillOf(1), '100%')
})
