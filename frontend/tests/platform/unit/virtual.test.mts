import assert from 'node:assert/strict'
import test from 'node:test'
import { rowWindow } from '@/platform/lib/virtual'

test('the first and the last row', () => {
  assert.deepEqual(rowWindow(0, 520, 5_000, 52), { start: 0, end: 18, before: 0, after: 4_982 * 52 })
  assert.deepEqual(rowWindow(52 * 100, 520, 5_000, 52), { start: 92, end: 118, before: 92 * 52, after: 4_882 * 52 })
  assert.deepEqual(rowWindow(-4_000, 520, 5_000, 52), { start: 0, end: 9, before: 0, after: 4_991 * 52 })
  for (const top of [5_000 * 52 - 520, 1e9]) assert.equal(rowWindow(top, 520, 5_000, 52).end, 5_000)
})
test('the gaps always add up, and what is seen is always drawn', () => {
  for (let top = -900; top < 5_000 * 40 + 900; top += 317) {
    const w = rowWindow(top, 777, 5_000, 40), a = Math.max(0, Math.floor(top / 40)), b = Math.min(5_000, Math.ceil((top + 777) / 40))
    assert.equal(w.before + (w.end - w.start) * 40 + w.after, 5_000 * 40)
    assert.ok(w.start < w.end && w.end - w.start <= 20 + 1 + 16, String(top))
    assert.ok(b <= 0 || a >= 5_000 || (w.start <= a && w.end >= b), String(top))
  }
})
test('a short list, and none at all', () => {
  assert.deepEqual(rowWindow(0, 520, 3, 52), { start: 0, end: 3, before: 0, after: 0 })
  for (const [n, h] of [[0, 52], [10, 0], [-1, 52]] as const) assert.deepEqual(rowWindow(0, 520, n, h), { start: 0, end: 0, before: 0, after: 0 })
})
