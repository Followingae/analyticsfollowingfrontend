import assert from 'node:assert/strict'
import test from 'node:test'
import { boxId, changed, moveOf, spotOf, still, type Spot } from './place.pure'

const item = (list: string, index: number, count: number): Spot => ({ kind: 'item', list, index, count })
const box = (list: string, count: number): Spot => ({ kind: 'list', list, count })

test('what an item and the box of a list carry is read, and nothing else is', () => {
  assert.deepEqual(spotOf({ sortable: { containerId: 'shortlist', index: 2, items: ['a', 'b', 'c'] } }), item('shortlist', 2, 3))
  assert.deepEqual(spotOf({ box: { list: 'booked', count: 0 } }), box('booked', 0))
  // An item the engine has not placed yet has no index.
  assert.equal(spotOf({ sortable: { containerId: 'shortlist', index: -1, items: [] } }), null)
  for (const v of [undefined, null, 'a', 3, {}, { sortable: null }, { sortable: { containerId: 'x' } }, { box: { list: 3, count: 0 } }]) assert.equal(spotOf(v), null)
  assert.notEqual(boxId('a'), 'a')
})
test('inside its own list a thing takes the place of the one it stands over', () => {
  const m = moveOf('sara', item('shortlist', 0, 5), item('shortlist', 3, 5))
  assert.deepEqual(m, { id: 'sara', from: { list: 'shortlist', index: 0, count: 5 }, to: { list: 'shortlist', index: 3, count: 5 } })
  assert.equal(m !== null && changed(m), true)
  // Over itself, and over the free part of its own list, it stays where it was.
  for (const over of [item('shortlist', 0, 5), box('shortlist', 5)]) { const same = moveOf('sara', item('shortlist', 0, 5), over); assert.equal(same !== null && changed(same), false) }
})
test('in another list it goes before the one it stands over, or to the end', () => {
  assert.deepEqual(moveOf('sara', item('shortlist', 4, 5), item('booked', 1, 8))?.to, { list: 'booked', index: 1, count: 9 })
  assert.deepEqual(moveOf('sara', item('shortlist', 4, 5), box('booked', 8))?.to, { list: 'booked', index: 8, count: 9 })
  assert.deepEqual(moveOf('sara', item('shortlist', 4, 5), box('empty', 0))?.to, { list: 'empty', index: 0, count: 1 })
  const m = moveOf('sara', item('shortlist', 0, 5), item('booked', 0, 8))
  assert.equal(m !== null && changed(m), true)
})
test('over nothing, or started from nothing, there is no move', () => {
  assert.equal(moveOf('sara', item('shortlist', 0, 5), null), null)
  assert.equal(moveOf('sara', null, item('shortlist', 0, 5)), null)
  assert.equal(moveOf('sara', box('shortlist', 5), item('shortlist', 0, 5)), null)
})
test('a transition of no time is none', () => {
  for (const t of [undefined, 'transform 0ms linear', 'transform 0s ease']) assert.equal(still(t), true)
  for (const t of ['transform 240ms cubic-bezier(0.2, 0, 0, 1)', 'transform 200ms ease', 'transform 0.24s ease']) assert.equal(still(t), false)
})
