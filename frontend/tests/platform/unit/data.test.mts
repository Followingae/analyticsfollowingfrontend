import assert from 'node:assert/strict'
import test from 'node:test'
import { changesOf, firstFocus, plainSpec, specOf, typedRight, typing } from '@/platform/data/confirm-spec'
import { hintOf, parseStream, waitMs } from '@/platform/data/live'
import { Outbox, type Waiting } from '@/platform/data/outbox'
import { Receipts } from '@/platform/data/receipts'
import type { Card } from '@/platform/data/shape'
import { grant, openAreas, openEnvelope, openMe, openProblem, UNSURE } from '@/platform/data/wire.pure'
import { hrefOf, KINDS, openRef } from '@/platform/lib/entity'
import { defineStates, movesOf, resolve } from '@/platform/state/define'
import { liveDay } from '@/platform/state/maps/live_day.map'
import { payable } from '@/platform/state/maps/payable.map'
import { reviewItem } from '@/platform/state/maps/review_item.map'

/** A value the test cannot go on without. */
const must = <T,>(v: T | null | undefined): T => { assert.ok(v !== null && v !== undefined); return v }
const card = (o: object = {}): Card => ({ title: 'T', flags: [], before: {}, after: {}, version: '1', confirm: 'f', confirm_required: true, ...o }) as Card
const sara = { name: 'Sara Haddad', address: 'sara@example.com' }
test('confirm: the eight cases', () => {
  const a = specOf('money', card({ money: { cost: { total_cents: 9_000_000 } } }))
  assert.equal(a?.kind, 'money'); assert.equal(a?.amount?.cents, 9_000_000); assert.equal(typing(must(a)), 'amount')
  const b = specOf('money', card({ money: { cost: { total_cents: 9_000_000 } }, message: { to: [sara], body: 'It is on its way' } }))
  assert.equal(b?.kind, 'outbound'); assert.equal(b?.amount?.cents, 9_000_000); assert.equal(typing(must(b)), 'amount')
  const c = specOf('money', card({ money: { cost: { total_cents: 9_000_000 } }, message: { to: [], body: 'x' } }))
  assert.equal(c?.kind, 'money'); assert.equal(c?.message, null); assert.equal(c?.line, 'Nobody is told.')
  const d = specOf('destructive', card({ message: { to: [sara], body: 'b' } }), { readings: [{ was: 'gone', text: 'All open applications' }], typeText: 'CLOSE' })
  assert.equal(d?.kind, 'outbound'); assert.equal(d?.readings.length, 1); assert.equal(typing(must(d)), 'word'); assert.equal(typedRight(must(d), ' CLOSE '), true); assert.equal(typedRight(must(d), 'close'), false)
  const e = specOf('destructive', card({ message: { to: [], body: 'b' } }), { readings: [{ was: 'gone', text: 'x' }], typeText: 'CLOSE' })
  assert.equal(e?.kind, 'destructive'); assert.equal(typing(must(e)), 'word')
  assert.equal(specOf('routine', card({ message: null }))?.kind, 'routine')
  assert.equal(specOf('outbound', card({})), null); assert.equal(specOf('outbound', card({ message: { to: [], body: 'x' } })), null)
  const g = specOf('none', card({ money: { cost: { total_cents: 20_000_000 } } }))
  assert.equal(g?.kind, 'money'); assert.equal(typing(must(g)), 'amount'); assert.equal(firstFocus(must(g)), 'type'); assert.equal(typedRight(must(g), '200,000'), true); assert.equal(typedRight(must(g), '20000'), false)
})
test('confirm: what approve shows at exactly 25,000 and just under it', () => {
  assert.equal(typing(must(specOf('none', card({ money: { sell: { total_cents: 2_500_000 } } })))), 'amount'); assert.equal(typing(must(specOf('none', card({ money: { sell: { total_cents: 2_499_999 } } })))), null)
})
test('confirm: changes are words, raw values are reported and never drawn', () => {
  const { changes, unread } = changesOf(card({ before: { Stage: { state: 'ready', map: 'creator' }, 'Due': { at: '2026-12-03T13:00:00Z' }, sell_reel_aed_cents: 240000, Lines: [1], Same: 'x' }, after: { Stage: { state: 'paused', map: 'creator' }, 'Due': null, sell_reel_aed_cents: 260000, Lines: [{ id: 'u' }], Same: 'x' }, money: { sell: { from_cents: 240_000, to_cents: 260_000 }, margin: { to_pct: 40 } } }))
  assert.deepEqual(changes.map((c) => c.label), ['Stage', 'Due', 'Sell', 'Margin %']); assert.deepEqual(unread, ['sell_reel_aed_cents', 'Lines']); assert.deepEqual(changes[2]?.to, { cents: 260_000, side: 'sell' })
})
test('confirm: what is carried along', () => {
  const s = specOf('outbound', card({ message: { to: [sara, { ...sara, warn: 'Asked today' }], from: 'partners@example.com', subject: 'S', body: 'B', html: '<p>B</p>', files: [{ name: 'a.pdf', type: 'application/pdf', size: 1 }], goes_at: '2026-12-01T05:00:00Z', already: [{ name: 'Sara', at: '2026-11-30T06:12:00Z' }] } }))
  assert.equal(s?.message?.html, '<p>B</p>'); assert.equal(s?.message?.files.length, 1); assert.equal(s?.message?.goesAt, '2026-12-01T05:00:00Z'); assert.equal(s?.message?.already.length, 1); assert.equal(s?.message?.to[1]?.warn, 'Asked today')
  assert.equal(firstFocus(plainSpec('Reject?', { note: { label: 'Why', required: true } })), 'note'); assert.equal(firstFocus(plainSpec('Lock?')), 'cancel')
})
test('wire', () => {
  assert.equal(grant('do'), 'do'); assert.equal(grant('submit'), 'submit'); assert.equal(grant('yes'), 'do'); assert.equal(grant('maybe'), 'no')
  const held = openEnvelope(202, { success: false, held_for_approval: true, pending_action_id: 'p1', action: 'Send a proposal', detail: 'Sent for approval.', submission: { id: 'p1', action: 'proposal.send', title: 'Send Summer Launch', revision: 1 } }).submitted
  assert.deepEqual(held, { id: 'p1', title: 'Send Summer Launch', said: 'Sent for approval' })
  assert.equal(openEnvelope(202, { success: false, held_for_approval: true, pending_action_id: 'p1', detail: 'This is already waiting for approval.', submission: { id: 'p1', title: 'X' } }).submitted?.said, 'This is already waiting for approval')
  const s = openEnvelope(200, { success: true, data: { state: 'scheduled' }, meta: { undo: { id: 'u', until: '2026-11-30T10:00:08Z', seconds: 7.4 } } }); assert.equal(s.scheduled, true); assert.deepEqual(s.undo, { id: 'u', seconds: 7.4 })
  for (const role of ['founder', 'cofounder', 'ceo']) assert.deepEqual(openMe({ id: '1', role, money: 'leadership', owns: [] }).money, { cost: true, sell: true, margin: true, payout: true })
  assert.deepEqual(openMe({ role: 'talent_manager', money: 'talent' }).money, { cost: true, sell: false, margin: false, payout: false }); assert.deepEqual(openMe({ role: 'account_manager', money: 'account' }).money, { cost: false, sell: true, margin: false, payout: false })
  assert.deepEqual(openMe({ role: 'brand', view_only: true, money: 'leadership' }).money, { cost: false, sell: false, margin: false, payout: false }); assert.deepEqual(openMe({ role: 'none', money: 'leadership' }).money, { cost: false, sell: false, margin: false, payout: false })
  assert.deepEqual(openMe({ role: 'cofounder', owns: [] }).owns, ['leadership', 'finance']); assert.deepEqual(openMe({ role: 'cofounder', owns: ['talent'] }).owns, ['talent'])
  assert.deepEqual(openAreas({ areas: ['creators', 3] }), ['creators']); assert.deepEqual(openAreas({ switches: { 'area.log': true, 'area.sell': false } }), ['log'])
  assert.equal(openProblem(0, null, null, true).message, UNSURE); assert.equal(openProblem(0, null, null, false).message, 'The request did not reach the server.'); assert.equal(openProblem(502, null, 'r1', true).message, UNSURE)
  assert.equal(openProblem(409, { code: 'stale', detail: 'Somebody changed it.', current: { a: 1 } }, null, true).message, 'Somebody changed it.'); assert.equal(openProblem(409, { code: 'refresh_required', detail: 'x' }, null).kind, 'old-tab'); assert.equal(openProblem(404, { code: 'switched_off' }, null).kind, 'switched-off')
  assert.deepEqual(openProblem(422, { detail: [{ loc: ['body', 'name'], msg: 'Required' }] }, null).fields, { name: 'Required' })
})
test('receipts: the window is counted from the answer, and the act is gone when it closes', async () => {
  let t = 1000, called = 0
  const r = new Receipts(() => t), id = r.done('Approved', async () => { called++ }, { windowMs: 5000, scheduled: true })
  assert.equal(r.shown()[0]?.ms, 5000); t += 4900; assert.equal(r.last()?.id, id); t += 200; assert.equal(r.last(), null); assert.equal(await r.press(id), false); assert.equal(called, 0)
  const plain = r.done('Moved', async () => { called++ }); assert.equal(r.shown().at(-1)?.ms, 6000); r.hide(plain); t += 4 * 60_000; assert.equal(r.last()?.id, plain); assert.equal(await r.press(plain), true); assert.equal(called, 1); assert.equal(await r.press(plain), false)
  const short = r.done('Short', async () => undefined, { windowMs: 2000 }); t += 2100; assert.equal(r.open(must(r.shown().find((x) => x.id === short))), false)
  assert.equal(r.done('None', async () => undefined, { windowMs: -8000 }) > 0, true); assert.equal(r.last(), null)
  const bad = r.done('Bad', async () => { throw new Error('It is too late to take that back.') }); assert.equal(await r.press(bad), false); assert.equal(r.shown().find((x) => x.id === bad)?.error, 'It is too late to take that back.'); assert.equal(r.open(must(r.shown().find((x) => x.id === bad))), true)
})
test('receipts: held, flushed, at most two', async () => {
  const log: string[] = [], r = new Receipts(), held = (n: string, ms = 40) => ({ line: n, ms, commit: async (k: boolean) => { log.push(n + (k ? '!' : '')) }, cancel: () => { log.push(`${n} undone`) } })
  r.hold(held('a')); r.hold(held('b')); r.hold(held('c')); assert.deepEqual(log, ['a']); assert.equal(await r.press(must(r.shown().find((x) => x.line === 'c')).id), true); r.flush(); assert.deepEqual(log, ['a', 'c undone', 'b!'])
  r.hold(held('d')); await new Promise((f) => setTimeout(f, 80)); assert.equal(log.at(-1), 'd')
  const l = r.lost('not sent', async () => undefined); assert.equal(r.shown().find((x) => x.id === l)?.ms, 0); await r.press(l); assert.ok(!r.shown().some((x) => x.id === l))
})
test('outbox: in order, once each, one at a time, only mine, refused stays', async () => {
  const rows = new Map<string, Waiting>(), store = { all: async () => [...rows.values()], put: async (w: Waiting) => { rows.set(w.idem, w) }, remove: async (id: string) => { rows.delete(id) } }, sent: string[] = []
  let online = false
  const box = new Outbox(store, 'me', async (w) => { if (!online) return 'later'; sent.push(w.line); return w.line === 'bad' ? { refused: 'This client is closed.' } : 'sent' })
  rows.set('x', { idem: 'x', verb: 'comment', path: '/log/comments', body: {}, line: 'theirs', by: 'other', at: 1, refused: null })
  await box.open(); assert.equal(box.waiting().length, 0)
  for (const line of ['one', 'bad', 'two']) assert.equal(await box.keep({ idem: line, verb: 'newEntry', path: '/log/entries', body: { text: line }, line }), true)
  await box.flush(); assert.deepEqual(sent, []); assert.equal(box.waiting().length, 3)
  online = true; await Promise.all([box.flush(), box.flush()]); assert.deepEqual(sent, ['one', 'bad', 'two']); assert.deepEqual(box.waiting().map((w) => w.refused), ['This client is closed.'])
  await box.flush(); assert.equal(sent.length, 3); await box.drop('bad'); assert.equal(box.waiting().length, 0); assert.equal(rows.size, 1)
  const broken = new Outbox({ ...store, put: async () => { throw new Error('full') } }, 'me', async () => 'sent'); assert.equal(await broken.keep({ idem: 'z', verb: 'comment', path: '/log/comments', body: {}, line: 'z' }), false)
})
test('live: the tail, hints, resync', () => {
  const a = parseStream('id: 7\nevent: changed\ndata: {"kind":"booking","id":"b1"}\n\nevent: resync\ndata: {}\n\n: ping\n\ndata: {"ki'); assert.deepEqual(a.events.map((e) => e.event), ['changed', 'resync']); assert.equal(a.rest, 'data: {"ki'); assert.equal(a.events[0]?.id, '7')
  assert.deepEqual(hintOf('{"kind":"booking","id":"b1"}'), { kind: 'booking', id: 'b1' }); assert.deepEqual(hintOf('{"topic":"record:proposal:p1"}'), { kind: 'proposal', id: 'p1' }); assert.equal(hintOf('nope'), null); assert.equal(hintOf('{}'), null)
  assert.deepEqual([0, 1, 2, 3, 9].map((n) => waitMs(n, 0)), [3000, 3000, 5000, 10000, 60000])
})
test('addresses: the team, a client, a merchant', () => {
  assert.equal(hrefOf({ kind: 'booking', id: 'b 1', parent: 'c1' }), '/work/campaigns/c1/ladder?creator=b%201'); assert.equal(hrefOf({ kind: 'booking', id: 'b1' }), '/work/pipeline?id=b1')
  assert.equal(hrefOf({ kind: 'review_item', id: 'i' }, 'brand'), '/review/i'); assert.equal(hrefOf({ kind: 'review_item', id: 'i' }, 'merchant'), '/merchant/review/i'); assert.equal(hrefOf({ kind: 'payable', id: 'p' }, 'brand'), null); assert.equal(hrefOf({ kind: 'booking', id: 'b' }, 'brand'), null)
  for (const k of KINDS) for (const who of ['brand', 'merchant'] as const) assert.ok(!/^\/(work|superadmin|ops|staff)/.test(hrefOf({ kind: k, id: 'x', parent: 'y' }, who) ?? ''), k)
  assert.deepEqual(openRef('creator:abc'), { kind: 'creator', id: 'abc' }); assert.equal(openRef('nope:1'), null)
})
test('states on a brand surface fail closed', () => {
  assert.equal(resolve(payable, 'owed', { brand: true }), null); assert.equal(resolve(payable, 'owed')?.label, 'Owed'); assert.equal(resolve(reviewItem, 'weird', { brand: true }), null); assert.equal(resolve(reviewItem, 'weird')?.label, 'Unknown')
  assert.equal(resolve(reviewItem, 'with_us', { brand: true }), null); assert.equal(resolve(reviewItem, 'with_client', { brand: true, late: true })?.tone, 'warn'); assert.equal(resolve(liveDay, 'late', { brand: true })?.label, 'On the way'); assert.equal(resolve(liveDay, 'out', { brand: true }), null)
  const loose = defineStates({ entity: 'x', order: ['a'], states: { a: { label: 'A', tone: 'info', icon: 'clock', owner: ['talent'], next: null, moves: {} } }, from: { a: 'a' } }); assert.equal(resolve(loose, 'a', { brand: true }), null)
})
test('two verbs to one target, two targets of one verb', () => {
  assert.deepEqual(movesOf(reviewItem, 'with_client').map((m) => [m.to, m.verb, m.drag]), [['changes_requested', 'requestChanges', true], ['changes_requested', 'recordAnswer', false], ['talk_to_us', 'talkToUs', true], ['approved', 'approvePiece', true], ['approved', 'recordAnswer', false]])
  assert.deepEqual(movesOf(payable, 'approved').map((m) => m.to), ['in_run', 'paid', 'cancelled'])
})
