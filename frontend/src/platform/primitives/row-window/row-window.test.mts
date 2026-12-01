import assert from 'node:assert/strict'
import test from 'node:test'
import { rowWindow } from '@/platform/lib/virtual'
import { pixels, sameWindow, seenOf, settle, UNSEEN } from './seen.pure'

test('what a list sees in a box of its own and on the page', () => {
  // A box that starts at 200 and is 520 high; the list begins 40 under its edge, then is scrolled 1,000 further.
  assert.deepEqual(seenOf(240, { top: 200, height: 520 }, 800), { top: -40, view: 520 })
  assert.deepEqual(seenOf(-760, { top: 200, height: 520 }, 800), { top: 960, view: 520 })
  // The page: the list starts 300 under the top of the window, then 5,000 above it.
  assert.deepEqual(seenOf(300, null, 800), { top: -300, view: 800 })
  assert.deepEqual(seenOf(-5_000, null, 800), { top: 5_000, view: 800 })
})
test('before anything is measured the first rows are drawn, and none without a height', () => {
  assert.deepEqual(rowWindow(UNSEEN.top, UNSEEN.view, 5_000, 52), { start: 0, end: 9, before: 0, after: 4_991 * 52 })
  assert.deepEqual(rowWindow(UNSEEN.top, UNSEEN.view, 5_000, 0), { start: 0, end: 0, before: 0, after: 0 })
})
test('a scroll inside one row keeps what was seen, the next row does not', () => {
  const was = { top: 530, view: 520 }
  assert.equal(settle(was, { top: 571, view: 520 }, 5_000, 52), was)
  const next = { top: 572, view: 520 }
  assert.equal(settle(was, next, 5_000, 52), next)
  // The same place with fewer rows or another height is another window.
  assert.equal(sameWindow(rowWindow(520, 520, 5_000, 52), rowWindow(520, 520, 20, 52)), false)
  assert.equal(sameWindow(rowWindow(520, 520, 5_000, 52), rowWindow(520, 520, 5_000, 40)), false)
})
test('5,000 rows: every step of a scroll draws what is seen, and the gaps add up', () => {
  let seen = UNSEEN, draws = 0
  for (let y = 0; y <= 5_000 * 52; y += 13) {
    const now = settle(seen, seenOf(240 - y, { top: 200, height: 520 }, 800), 5_000, 52)
    if (now !== seen) draws++
    seen = now
    const w = rowWindow(seen.top, seen.view, 5_000, 52), first = Math.max(0, Math.floor((y - 40) / 52)), last = Math.min(5_000, Math.ceil((y - 40 + 520) / 52))
    assert.equal(w.before + (w.end - w.start) * 52 + w.after, 5_000 * 52)
    assert.ok(first >= 5_000 || (w.start <= first && w.end >= last), String(y))
    assert.ok(w.end - w.start <= 11 + 16, String(y))
  }
  // A draw when a row comes in at one edge or the other, never one per scroll event: 20,001 events were heard.
  assert.ok(draws > 4_900 && draws <= 2 * 5_000 + 2, String(draws))
})
test('a height is read with its fraction, and what is no length is 0', () => {
  assert.equal(pixels('55.25px'), 55.25)
  assert.equal(pixels('52px'), 52)
  for (const v of ['auto', '', '0px', '-4px', 'NaNpx']) assert.equal(pixels(v), 0)
})
