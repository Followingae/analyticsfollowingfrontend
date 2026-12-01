import assert from 'node:assert/strict'
import test from 'node:test'
import { ENTITY_ICON, ENTITY_LABEL } from '@/platform/icons/entity'
import { CORE } from '@/platform/icons/glyphs.core'
import { REST } from '@/platform/icons/glyphs'
import { ICON_KEYS } from '@/platform/icons/map'
import { hrefOf, KINDS, openRef } from '@/platform/lib/entity'

test('no address of a client or a merchant is one of the team', () => {
  for (const kind of KINDS) for (const who of ['brand', 'merchant'] as const) for (const parent of ['p', null]) assert.ok(!/^\/(?:work|superadmin|ops|staff)/.test(hrefOf({ kind, id: 'x', parent }, who) ?? ''), `${kind} ${who}`)
})
test('every kind has an address of the team, escaped, with nothing left to fill in', () => {
  for (const kind of KINDS) for (const parent of ['p q', null]) {
    const at = hrefOf({ kind, id: 'a/b', parent })
    assert.ok(at.startsWith('/work/') && !/[{} ]/.test(at) && !at.includes('a/b'), at)
  }
  assert.equal(hrefOf({ kind: 'participant', id: 'p1' }), '/work/fa/campaigns')
  assert.equal(hrefOf({ kind: 'booking', id: 'b1' }, 'brand'), null)
})
test('what ?open= carries', () => {
  assert.deepEqual(openRef('creator:a:b'), { kind: 'creator', id: 'a:b' })
  for (const v of [null, '', 'creator', 'creator:', 'toString:x', 'nope:1', ' creator:a']) assert.equal(openRef(v), null)
})
test('every key of the closed list is drawn by exactly one of the two sets, and every kind has a glyph and a word', () => {
  const keys = new Set<string>(ICON_KEYS), drawn = [...Object.keys(CORE), ...Object.keys(REST)]
  assert.equal(keys.size, ICON_KEYS.length)
  assert.deepEqual(drawn.sort(), [...keys].sort())
  for (const k of KINDS) assert.ok(keys.has(ENTITY_ICON[k]) && ENTITY_LABEL[k].length > 2, k)
})
test('the glyph of every kind is the one the contract names', () => {
  const table = 'creator userRound, client building2, merchant store, merchant_lead store, deal handshake, proposal fileText, share_link share2, campaign megaphone, booking calendarClock, app_campaign smartphone, participant userRound, agent_thread messagesSquare, review_item imagePlay, enrolment fileSignature, casting clapperboard, list listChecks, client_list listChecks, invoice receiptText, payable banknote, payout_run banknote, withdrawal banknote, receipt_claim banknote, contract signature, log_entry clipboardList, brief notebookPen, conversation messagesSquare, decision badgeCheck, calendar_item calendarDays, person circleUserRound, account circleUserRound, broadcast radio, report chartColumn'
  assert.deepEqual({ ...ENTITY_ICON }, Object.fromEntries(table.split(', ').map((pair) => pair.split(' '))))
  assert.equal(Object.keys(ENTITY_ICON).length, KINDS.length)
})
