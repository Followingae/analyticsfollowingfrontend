import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { ICON_KEYS } from '@/platform/icons/map'
import { movesOf, OWNER_LABEL, resolve, stateOf, type StateDef, type StateMap } from '@/platform/state/define'
import { booking } from '@/platform/state/maps/booking.map'
import { campaign } from '@/platform/state/maps/campaign.map'
import { invoice } from '@/platform/state/maps/invoice.map'
import { liveDay } from '@/platform/state/maps/live_day.map'
import { proposal } from '@/platform/state/maps/proposal.map'
import { reviewItem } from '@/platform/state/maps/review_item.map'
import { seat } from '@/platform/state/maps/seat.map'
import { mapFor, STATE_MAPS } from '@/platform/state/registry'
import { isKnown, know, verbOf, type Verb, type VerbId } from '@/platform/state/verb'
import { VERBS } from '@/platform/state/verbs'
import { BRAND_VERBS } from '@/platform/state/verbs.brand'

/** One line per state, in the map's order: the raw values that mean it besides its own name. A state that is added to a map is added here. */
const FROM: Readonly<Record<string, string>> = {
  'booking.enrolled': '',
  'booking.rate_agreed': '',
  'booking.contracted': '',
  'booking.briefed': '',
  'booking.content_in': '',
  'booking.content_approved': '',
  'booking.posted': '',
  'booking.paid': '',
  'booking.dropped': '',
  'proposal.building': '',
  'proposal.draft': '',
  'proposal.pending_internal_review': '',
  'proposal.internal_changes_requested': '',
  'proposal.internally_approved': '',
  'proposal.sent': '',
  'proposal.in_review': '',
  'proposal.more_requested': '',
  'proposal.client_confirmed': '',
  'proposal.approved': '',
  'proposal.rejected': '',
  'proposal.agreement': '',
  'campaign.setting_up': 'draft in_review',
  'campaign.booking': '',
  'campaign.delivering': 'active',
  'campaign.reporting': '',
  'campaign.closed': 'completed archived',
  'campaign.paused': '',
  'campaign.cancelled': '',
  'app_campaign.draft': '',
  'app_campaign.in_review': '',
  'app_campaign.approved': '',
  'app_campaign.live': 'active',
  'app_campaign.paused': '',
  'app_campaign.closed': 'completed cancelled archived',
  'participant.applied': 'pending_brand_approval',
  'participant.approved': 'accepted active',
  'participant.visited': '',
  'participant.completed': '',
  'participant.not_selected': 'brand_rejected',
  'participant.released': 'cancelled',
  'participant.withdrew': 'declined_by_creator',
  'creator.contact_only': '',
  'creator.found': '',
  'creator.light_check': '',
  'creator.waiting_review': 'pending_review pending',
  'creator.to_price': 'inactive',
  'creator.ready': 'active',
  'creator.booked_before': '',
  'creator.paused': '',
  'creator.off_lists': 'blacklisted',
  'creator.not_taken': 'rejected',
  'analytics.pending': '',
  'analytics.queued': '',
  'analytics.processing': '',
  'analytics.completed': '',
  'analytics.failed': '',
  'analytics.skipped': '',
  'analytics.unavailable': '',
  'duplicate.open': '',
  'duplicate.joined': 'merged',
  'duplicate.apart': 'different',
  'invoice.draft': '',
  'invoice.awaiting_approval': '',
  'invoice.issued': 'unpaid overdue',
  'invoice.part_paid': 'partial',
  'invoice.paid': '',
  'invoice.void': 'voided',
  'payable.owed': '',
  'payable.approved': '',
  'payable.in_run': 'included',
  'payable.blocked': '',
  'payable.paid': '',
  'payable.cancelled': '',
  'payout_run.draft': '',
  'payout_run.checked': '',
  'payout_run.file_generated': '',
  'payout_run.executed': '',
  'payout_run.cancelled': '',
  'log_entry.open': '',
  'log_entry.in_progress': 'doing',
  'log_entry.waiting_on_client': '',
  'log_entry.done': '',
  'log_entry.wont_do': 'dropped',
  'casting.draft': '',
  'casting.awaiting_approval': '',
  'casting.live': '',
  'casting.filled': '',
  'casting.asked': '',
  'casting.event_day': '',
  'casting.closed': '',
  'seat.replied': 'collecting countered',
  'seat.unsure': 'handover human',
  'seat.committed': 'done',
  'seat.standby': '',
  'seat.confirmed': '',
  'seat.arrived': '',
  'seat.cancelled': '',
  'seat.no_show': '',
  'seat.said_no': 'declined closed',
  'live_day.confirmed': '',
  'live_day.on_the_way': '',
  'live_day.arrived': '',
  'live_day.late': '',
  'live_day.out': '',
  'review_item.awaited': 'app:pending',
  'review_item.in_production': 'ugc:pending',
  'review_item.with_us': 'content:pending',
  'review_item.checked': '',
  'review_item.with_client': 'content:in_review app:submitted ugc:uploaded ugc:in_review',
  'review_item.changes_requested': 'content:changes_requested app:revision_requested app:rejected ugc:revision_requested',
  'review_item.talk_to_us': '',
  'review_item.approved': 'content:approved app:approved ugc:approved ugc:final',
  'review_item.deemed_approved': '',
  'review_item.posted': '',
  'review_item.proof_in': '',
  'review_item.proof_checked': 'app:verified',
  'review_item.visit_in': '',
  'review_item.visit_checked': '',
  'review_item.flagged': '',
  'review_item.cancelled': 'app:cancelled',
  'visit.not_booked': '',
  'visit.booked': '',
  'visit.visit_day': '',
  'visit.checked_in': '',
  'visit.recorded': '',
  'visit.missed': '',
  'visit.venue_reported': '',
  'visit.released': '',
  'deal.new': '',
  'deal.meeting_due': '',
  'deal.meeting_done': '',
  'deal.proposal_due': '',
  'deal.proposal_sent': '',
  'deal.agreement_sent': '',
  'deal.agreement_signed': '',
  'deal.won': '',
  'deal.lost': '',
  'brief.draft': 'sent opened in_progress',
  'brief.brief_sent': 'submitted',
  'brief.received': '',
  'brief.sourcing': '',
  'brief.proposal_sent': '',
  'brief.withdrawn': '',
  'approval.pending': '',
  'approval.scheduled': '',
  'approval.approved': 'executed executing',
  'approval.sent_back': '',
  'approval.rejected': '',
  'approval.withdrawn': '',
  'approval.expired': '',
  'approval.failed': '',
  'approval.uncertain': '',
  'merchant.invited': '',
  'merchant.reminded': '',
  'merchant.signed_up': '',
  'merchant.in_review': '',
  'merchant.approved': '',
  'merchant.sent_back': '',
  'merchant.live': '',
  'merchant_lead.new': '',
  'merchant_lead.contacted': '',
  'merchant_lead.applied': '',
  'merchant_lead.approved': '',
  'merchant_lead.live': '',
  'merchant_lead.lost': '',
  'quote.new': '',
  'quote.quoted': '',
  'quote.won': '',
  'quote.lost': '',
  'enrolment.pending_approval': '',
  'enrolment.live': '',
  'enrolment.retracted': '',
  'enrolment.rejected': '',
  'enrolment.completed': '',
  'enrolment.expired': '',
  'agent_thread.queued': '',
  'agent_thread.sending': '',
  'agent_thread.sent': '',
  'agent_thread.confirmed': '',
  'agent_thread.wavering': '',
  'agent_thread.declined': '',
  'agent_thread.reschedule': '',
  'agent_thread.no_reply': '',
  'agent_thread.visited': '',
  'agent_thread.closed': '',
  'agent_thread.failed': '',
  'agent_thread.cancelled': '',
  'agent_thread.checking': '',
  'withdrawal.processing': '',
  'withdrawal.pending_manual_payout': '',
  'withdrawal.completed': '',
  'withdrawal.rejected': '',
  'withdrawal.cancelled': '',
  'receipt_claim.pending_review': '',
  'receipt_claim.submitted': '',
  'receipt_claim.approved': '',
  'receipt_claim.claimed': '',
  'receipt_claim.rejected': '',
  'share_link.active': '',
  'share_link.expired': '',
  'share_link.revoked': '',
  'client.prospect': '',
  'client.active': '',
  'client.paused': '',
  'client.dormant': '',
  'contract_payment.draft': '',
  'contract_payment.awaiting_payment': '',
  'contract_payment.funded': '',
  'contract_payment.paid': '',
  'contract_payment.cancelled': '',
  'agreement_paper.pending': '',
  'agreement_paper.sent': '',
  'agreement_paper.signed': '',
  'broadcast.draft': '',
  'broadcast.queued': '',
  'broadcast.sending': '',
  'broadcast.sent': '',
  'broadcast.failed': '',
  'broadcast.cancelled': '',
}
const MAPS: readonly (readonly [string, StateMap])[] = Object.entries(STATE_MAPS)
const VERB_ROWS: readonly (readonly [string, Verb])[] = Object.entries(VERBS)
const STATES = MAPS.flatMap(([entity, map]) => map.order.map((key) => ({ at: `${entity}.${key}`, map, key, def: defOf(map, key) })))
const dash = /[\u2012-\u2015\u2212]|\p{Extended_Pictographic}/u
const own = (o: object) => (k: string): boolean => Object.hasOwn(o, k)
const isVerb = own(VERBS), isIcon = (k: string): boolean => ICON_KEYS.some((x) => x === k)
function defOf(map: StateMap, key: string): StateDef<string> { const d = map.states[key]; assert.ok(d, key); return d }
const verbsOf = (def: StateDef<string>): string[] => Object.values(def.moves).flatMap((v) => (v === undefined ? [] : typeof v === 'string' ? [v] : [...v]))

test('maps: one file each, named by its entity, all of them in the registry', () => {
  const files = fs.readdirSync(new URL('../../../src/platform/state/maps/', import.meta.url)).map((f) => f.replace(/\.map\.ts$/, '')).sort()
  assert.deepEqual(MAPS.map(([e]) => e).sort(), files)
  for (const [entity, map] of MAPS) { assert.equal(map.entity, entity); assert.equal(mapFor(entity), map); assert.deepEqual([...map.order].sort(), Object.keys(map.states).sort()) }
  for (const word of ['', 'nobody_knows', 'toString', '__proto__', null, undefined]) assert.equal(mapFor(word), null)
})
test('maps: every value of every map means the state it should', () => {
  const read = Object.fromEntries(STATES.map(({ at, map, key }) => [at, Object.entries(map.from).filter(([raw, to]) => to === key && raw !== key).map(([raw]) => raw).join(' ')]))
  assert.deepEqual(read, FROM)
  for (const { map, key, at } of STATES) { assert.equal(stateOf(map, key), key, at); for (const raw of (FROM[at] ?? '').split(' ').filter(Boolean)) assert.equal(stateOf(map, raw), key, `${at} ${raw}`) }
  for (const [, map] of MAPS) for (const raw of ['', 'nobody_knows', 'toString', '__proto__', 'constructor', null, undefined]) assert.equal(stateOf(map, raw), null)
})
test('maps: moves lead to another state of the map, through a verb of the list', () => {
  for (const { at, map, key, def } of STATES) {
    for (const [to, v] of Object.entries(def.moves)) { assert.ok(map.order.includes(to), `${at} to ${to}`); assert.notEqual(to, key, at); if (typeof v === 'object') assert.equal(new Set(v).size, v.length, at) }
    for (const verb of verbsOf(def)) assert.ok(isVerb(verb), `${at} ${verb}`)
    assert.ok(def.next === null || isVerb(def.next), at); assert.ok(def.late?.next === undefined || isVerb(def.late.next), at)
  }
})
test('maps: words, owners and glyphs', () => {
  for (const { at, map, def } of STATES) {
    assert.ok(isIcon(def.icon), at); assert.ok(def.label !== '' && def.label.trim() === def.label, at); assert.ok(!def.limit || def.limit[0] < def.limit[1], at); assert.ok(def.owner.every(own(OWNER_LABEL)), at)
    for (const word of [def.label, def.brand ?? '', def.late?.label ?? '']) assert.doesNotMatch(word, dash, at)
    if (map.brand) assert.ok(def.brand === null || (def.brand !== undefined && def.brand !== ''), `${at} has no word for a client`); else assert.equal(def.brand, undefined, at)
  }
})
test('resolve: late changes what the map says, and nothing more', () => {
  const on = resolve(invoice, 'issued'), late = resolve(invoice, 'issued', { late: true })
  assert.deepEqual([on?.label, on?.tone, on?.owner, on?.next, on?.late], ['Issued', 'info', 'client', 'recordPayment', false])
  assert.deepEqual([late?.key, late?.label, late?.tone, late?.owner, late?.next, late?.late], ['issued', 'Overdue', 'bad', 'account', 'chasePayment', true])
  assert.deepEqual(resolve(booking, 'briefed', { late: true }), { key: 'briefed', label: 'Guide sent', tone: 'bad', icon: 'send', owner: 'creator', next: 'chaseContent', late: true, known: true })
  for (const { at, map, key, def } of STATES) { const r = resolve(map, key, { late: true }); assert.equal(r?.late, def.end !== true, at); assert.equal(r?.tone, def.end ? def.tone : 'bad', at) }
})
test('resolve: a client reads their word, or nothing', () => {
  for (const { at, map, key, def } of STATES) {
    const r = resolve(map, key, { brand: true }), late = resolve(map, key, { brand: true, late: true }); assert.equal(resolve(map, key)?.label, def.label, at)
    if (map.brand !== true || def.brand === null) { assert.equal(r, null, at); assert.equal(late, null, at); continue }
    assert.deepEqual([r?.label, r?.tone, late?.label, late?.tone], [def.brand, def.tone, def.brand, def.end ? def.tone : 'warn'], at)
  }
  assert.equal(resolve(booking, 'posted', { brand: true }), null); assert.equal(resolve(proposal, 'draft', { brand: true }), null); assert.equal(resolve(liveDay, 'out', { brand: true }), null)
  assert.equal(resolve(liveDay, 'late', { brand: true })?.label, 'On the way'); assert.equal(resolve(campaign, 'active', { brand: true })?.label, 'Running'); assert.equal(resolve(reviewItem, 'content:in_review', { brand: true })?.label, 'To review')
})
test('resolve: a value nobody knows reads Unknown for the team and is not drawn for a client', () => {
  for (const [, map] of MAPS) { assert.equal(resolve(map, 'nobody_knows', { brand: true }), null); assert.equal(resolve(map, null, { brand: true }), null) }
  assert.deepEqual(resolve(booking, 'nobody_knows'), { key: 'nobody_knows', label: 'Unknown', tone: 'neutral', icon: 'circleQuestionMark', owner: 'nobody', next: null, late: false, known: false })
  assert.equal(resolve(booking, null)?.key, ''); assert.equal(resolve(booking, 'toString', { late: true })?.known, false)
})
test('moves: two verbs of one target, the first is the drag', () => {
  assert.deepEqual(movesOf(booking, 'contracted'), [{ to: 'rate_agreed', label: 'Rate agreed', verb: 'stepBack', drag: true }, { to: 'briefed', label: 'Guide sent', verb: 'sendGuide', drag: true }, { to: 'briefed', label: 'Guide sent', verb: 'copyForWhatsApp', drag: false }, { to: 'dropped', label: 'Released', verb: 'releaseBooking', drag: true }])
  assert.deepEqual(movesOf(reviewItem, 'with_client').filter((m) => m.to === 'changes_requested').map((m) => [m.verb, m.drag]), [['requestChanges', true], ['recordAnswer', false]])
})
test('moves: two targets of one verb, and none where nothing may be done', () => {
  assert.deepEqual(movesOf(invoice, 'issued').map((m) => [m.to, m.verb]), [['part_paid', 'recordPayment'], ['paid', 'recordPayment'], ['void', 'voidInvoice']])
  assert.deepEqual(movesOf(booking, 'paid'), []); assert.deepEqual(movesOf(seat, 'confirmed').map((m) => m.to), ['standby', 'arrived', 'cancelled', 'no_show'])
})
test('verbs: one closed list, a client has a part of it', () => {
  assert.ok(Object.keys(BRAND_VERBS).every(isVerb))
  for (const [id, v] of VERB_ROWS) {
    assert.match(id, /^[a-z][A-Za-z0-9]*$/); assert.ok(isIcon(v.icon), id); assert.ok(v.act === null || /^[a-z_]+\.[a-z_]+$/.test(v.act), id); assert.ok(v.whyNeeded !== true || v.why, id); assert.ok(v.asked === undefined || v.act, id)
    for (const word of [v.label, v.working, v.done]) assert.notEqual(word, '', id)
    for (const word of [v.label, v.working, v.done, v.asked ?? '', v.why ?? '']) { assert.doesNotMatch(word, dash, id); assert.equal(word.trim(), word, id) }
    if (v.ask === 'destructive') assert.equal(v.group, 'danger', id); if (v.ask !== 'none' && v.ask !== 'routine') assert.equal(v.undo, undefined, `${id} cannot be taken back`)
  }
})
test('verbs: a page knows the verbs its root named and no others', () => {
  know(BRAND_VERBS); const all = Object.keys(VERBS).filter((id): id is VerbId => isVerb(id))
  assert.equal(isKnown('approvePiece'), true); assert.equal(isKnown('setMargin'), false); assert.throws(() => verbOf('setMargin'), /setMargin/); assert.equal(all.filter(isKnown).length, Object.keys(BRAND_VERBS).length)
  know(VERBS); assert.equal(verbOf('setMargin').act, 'creator.margin_set'); assert.ok(all.every(isKnown))
})
