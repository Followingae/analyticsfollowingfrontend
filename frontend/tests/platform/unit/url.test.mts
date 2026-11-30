import assert from 'node:assert/strict'
import test from 'node:test'
import { idAfter, patched, stepped } from '@/platform/lib/url.pure'

test('patched: only the named keys change, order and other keys stay', () => {
  assert.equal(patched('?view=mine&q=sara', { q: 'lina' }), '?view=mine&q=lina')
  assert.equal(patched('view=mine', { id: 'a b' }), '?view=mine&id=a+b')
  assert.equal(patched('?q=x', { q: null }), '')
  assert.equal(patched('', {}), '')
  assert.equal(patched('?tag=a&z=1&tag=b', { tag: ['c', 'd'] }), '?tag=c&tag=d&z=1')
  assert.equal(patched('?tag=a&tag=b&z=1', { tag: [] }), '?z=1')
  assert.equal(patched('?utm=1', { open: 'creator:abc' }), '?utm=1&open=creator%3Aabc')
})
test('idAfter', () => {
  const vectors = [['/work/creators/abc/rates', 'abc'], ['/work/creators/a%20b', 'a b'], ['/work/creators', null], ['/work/creators/', null], ['/work/creatorsx/abc', null], ['/work/creators/%E0%A4%A', null]] as const
  for (const [path, id] of vectors) assert.equal(idAfter(path, '/work/creators'), id)
})
test('stepped: the same screen, the next record, the tab behind it stays', () => {
  const vectors = [
    ['/work/creators/a', '/work/creators/z'], ['/work/campaigns/a/ladder', '/work/campaigns/z/ladder'], ['/work/fa/campaigns/a', '/work/fa/campaigns/z'], ['/work/mor/agreement/a', '/work/mor/agreement/z'], ['/work/log/12', '/work/log/z'], ['/work/inbox/c/a', '/work/inbox/c/z'],
    ['/review/a', '/review/z'], ['/merchant/review/a', '/merchant/review/z'], ['/campaigns/a/review', '/campaigns/z/review'], ['/nowhere/known/a', '/nowhere/known/z'],
  ] as const
  for (const [from, to] of vectors) assert.equal(stepped(from, 'z'), to)
  assert.equal(stepped('/work/creators/a', 'b/c'), '/work/creators/b%2Fc')
})
