'use client'
// Never a product file: every rule of data/act.ts and data/query.ts pressed in a browser by tests/platform/act.mjs. It brings its own host, so it needs no confirm box.
import { useQueryClient } from '@tanstack/react-query'
import { useMemo, useState, type ReactNode } from 'react'
import * as z from 'zod/mini'
import { grantOf, NoMoney, useSees, useViewer } from '@/platform/access/viewer'
import { ActHostContext, defineAction, defineBulk, defineFile, patchRow, useAct, type Act, type ActHost, type GoOptions } from '@/platform/data/act'
import type { ConfirmSpec } from '@/platform/data/confirm-spec'
import { file, page } from '@/platform/data/http'
import { key, useList } from '@/platform/data/query'
import { Receipts } from '@/platform/data/receipts'
import type { Card } from '@/platform/data/shape'
import { useSurface } from '@/platform/foundations/scope'
import type { AnyStoryFile } from '@/platform/kit/define'
import { NOW } from '@/platform/kit/fixtures/clock'
import { useNow } from '@/platform/lib/now'

const Row = z.object({ id: z.string(), name: z.string() })
type R = z.infer<typeof Row>
const touches = () => [key.one('creator', 'a'), key.lists('creator')]
const can = (g: string) => ({ can: { 'creator.edit': g, 'proposal.send': g, 'creator.release': g, 'list.delete': g, 'approval.answer': g, 'log.write': g, 'deal.lost': g, 'review.answer': g, 'creator_payment.mark_paid': g, 'list.edit': g, 'export.any': g, 'client.create': g, 'review.talk': g } })
const rename = defineAction<{ id: string; name: string; to?: string }>()({ verb: 'editCreator', at: (v) => `/creators/${v.to ?? v.id}`, body: (v) => ({ name: v.name }), answers: Row, receipt: (v) => `${v.name} saved`, touches, edit: (v) => patchRow<R>('creator', v.id, { name: v.name }) })
const sendIt = defineAction<{ id: string }>()({ verb: 'sendProposal', at: (v) => `/proposals/${v.id}/send`, answers: Row, receipt: () => 'Sent', touches })
const release = defineAction<{ id: string }>()({ verb: 'editCreator', at: (v) => `/creators/${v.id}/quiet`, answers: Row, receipt: () => 'Ready', touches })
const drop = defineAction<{ id: string }>()({ verb: 'deleteList', at: (v) => `/lists/${v.id}/delete`, answers: Row, readings: () => [{ was: 'gone', text: 'The list' }], receipt: () => 'Deleted', touches })
const answer = defineAction<{ id: string; card: Card }>()({ verb: 'approve', at: (v) => `/approvals/${v.id}/approve`, body: (_v, s) => ({ seen: s.seen }), card: (v) => v.card, answers: z.unknown(), receipt: (_v, r) => `Decided ${r === undefined ? 'later' : 'now'}`, touches: () => [] })
const entry = defineAction<{ text: string }>()({ verb: 'newEntry', at: () => '/log/entries', body: (v) => v, answers: Row, receipt: (v) => `Logged ${v.text}`, touches: () => [], keep: (v) => v.text })
const lose = defineAction<{ id: string }>()({ verb: 'loseDeal', at: (v) => `/deals/${v.id}/lose`, body: (_v, s) => ({ reason: s.note }), answers: Row, receipt: () => 'Lost', touches: () => [] })
const piece = defineAction<{ id: string }>()({ verb: 'approvePiece', side: 'brand', at: (v) => `/review/${v.id}/approve`, answers: Row, receipt: () => 'Approved', touches: () => [] })
const talk = defineAction<{ id: string }>()({ verb: 'talkToUs', side: 'brand', at: (v) => `/review/${v.id}/talk`, answers: Row, receipt: () => 'Sent', touches: () => [] })
const pays = defineAction<{ id: string }>()({ verb: 'pay', at: (v) => `/payables/${v.id}/pay`, answers: Row, receipt: () => 'Paid', touches: () => [] })
const many = defineBulk({ verb: 'addToList', at: '/lists/add', said: (n) => `${n} added`, touches: [] })
const down = defineFile<{ q: string }>()({ verb: 'exportRows', get: (v) => file('GET', '/creators/export/rows', { params: { q: v.q } }), name: () => 'creators.csv', receipt: () => 'Downloaded' })
export const cardOf = (o: object = {}): Card => ({ title: 'Send Summer Launch', flags: [], before: { Stage: { state: 'draft', map: 'proposal' } }, after: { Stage: { state: 'sent', map: 'proposal' } }, money: {}, message: { to: [{ name: 'Sara Haddad', address: 'sara@example.com', channel: 'email' }], subject: 'Hello', body: 'Words' }, evidence: [], version: '1', confirm: 'one', confirm_required: true, ...o })
/** Presses, writes what came back, and shows what the row shows. */
function B<V, A, K extends never>({ id, act, v, o, times = 1 }: { id: string; act: Act<V, A, K>; v: V; o?: GoOptions; times?: number }): ReactNode {
  const a = useAct(act), [out, setOut] = useState('')
  const row = typeof v === 'object' && v !== null && 'id' in v ? String(v.id) : ''
  return <><button type="button" id={id} onClick={() => { for (let n = 0; n < times; n++) void a.go(v, { row: can('do'), ...o }).then((x) => setOut((s) => `${s}${s ? ',' : ''}${x}`)) }}>{id}</button><p id={`${id}-out`}>{out}</p><p id={`${id}-is`}>{a.working ? 'working' : 'still'}</p><p id={`${id}-err`}>{a.error?.message ?? 'none'}</p><p id={`${id}-on`}>{[...a.on].map(([k, p]) => `${k}:${p.verb}:${p.error?.kind ?? 'ok'}`).join(' ') || `none ${row}`}</p></>
}
const P = B as unknown as (p: { id: string; act: unknown; v: unknown; o?: GoOptions; times?: number }) => ReactNode
function Rows() {
  const list = useList<R>({ key: key.list('creator', {}), fetch: (c, signal) => page(Row, '/creators', { params: { cursor: c }, signal }) })
  return <p id="rows">{list.read.status === 'ready' ? list.read.data.map((r) => r.name).join(',') : list.read.status}</p>
}
function Long() {
  const [q, setQ] = useState('a'), list = useList<R>({ key: key.list('client', { q }), fetch: (c, signal) => page(Row, '/clients', { params: { q, cursor: c }, signal }) }), edit = useAct(defineAction<{ id: string; name: string }>()({ verb: 'editClient', at: (v) => `/clients/${v.id}`, answers: Row, receipt: () => 'Saved', touches: () => [key.lists('client')] }))
  const rows = list.read.status === 'ready' ? list.read.data : []
  return <div><p id="long">{`${rows.length} ${list.previous ? 'previous' : 'own'} total ${list.total} next ${list.next} newer ${list.newer} first ${rows[0]?.name}`}</p><button type="button" id="more" onClick={list.more}>more</button><button type="button" id="other" onClick={() => setQ('b')}>other</button><button type="button" id="restart" onClick={list.restart}>restart</button>
    <button type="button" id="touch" onClick={() => void edit.go({ id: 'c1', name: 'x' }, { row: { can: { 'client.edit': 'do' } } })}>touch</button></div>
}
function Sees({ id }: { id: string }) { const s = useSees(), at = useSurface(); return <p id={id}>{`${s.sell} ${at}`}</p> }
function Today() { const [on, setOn] = useState(true); return <><Sees id="host" />{on ? <NoMoney><Sees id="page" /></NoMoney> : null}<button type="button" id="leave" onClick={() => setOn(false)}>leave</button></> }
function Clock() { return <p id="now">{String(useNow() === Date.parse(NOW))}</p> }
type Test = { say?: { note: string | null } | null; wait?: number; asked: ConfirmSpec[]; kept: unknown[]; client: unknown; receipts: Receipts }
/** Answers every question with fpTest.say, after fpTest.wait, and writes down what it was asked. */
function Host({ children }: { children: ReactNode }) {
  const viewer = useViewer(), client = useQueryClient(), [receipts] = useState(() => new Receipts()), g = globalThis as unknown as { fpTest: Test }
  g.fpTest = { ...(g.fpTest ?? { say: null, asked: [], kept: [] }), client, receipts }
  const host = useMemo<ActHost>(() => ({
    receipts, grant: (v, row) => grantOf(viewer, v, row), openDecision: () => undefined, keep: async (w) => { g.fpTest.kept.push(w); return true },
    confirm: async (spec) => { g.fpTest.asked.push(spec); if (g.fpTest.wait) await new Promise((f) => setTimeout(f, g.fpTest.wait)); return g.fpTest.say ?? null },
  }), [g, receipts, viewer])
  return <ActHostContext.Provider value={host}>{children}</ActHostContext.Provider>
}
const R1 = { id: 'a', name: 'Sara' }
export default {
  id: 'kit/probe', layer: 'core', covers: [],
  stories: {
    default: { alone: true, render: () => <Host><div><Rows />
      <P id="none" act={rename} v={{ id: 'a', name: 'No' }} o={{ row: can('no') }} /><P id="bad" act={rename} v={{ id: 'a', name: 'Bad', to: 'nope' }} /><P id="ok" act={rename} v={{ id: 'a', name: 'Lina', to: 'slow' }} /><P id="may" act={rename} v={{ id: 'a', name: 'May', to: 'held' }} o={{ row: can('submit') }} />
      <P id="moved" act={sendIt} v={{ id: 'p1' }} /><P id="quiet" act={release} v={{ id: 'q1' }} /><P id="nobody" act={sendIt} v={{ id: 'p2' }} /><P id="broken" act={sendIt} v={{ id: 'p3' }} /><P id="thrice" act={drop} v={{ id: 'l1' }} times={3} />
      <P id="routine" act={answer} v={{ id: 's1', card: cardOf({ message: null, title: 'Price Sara' }) }} /><P id="rich" act={answer} v={{ id: 's2', card: cardOf({ message: null, title: 'Pay the run', money: { cost: { total_cents: 10_000_000 } } }) }} /><P id="stale" act={answer} v={{ id: 's3', card: cardOf({ message: null, title: 'Price Sara' }) }} />
      <P id="double" act={entry} v={{ text: 'one' }} times={2} /><P id="other1" act={entry} v={{ text: 'two' }} /><P id="kept" act={entry} v={{ text: 'kept' }} /><P id="unsure" act={rename} v={{ id: 'a', name: 'Off', to: 'off' }} />
      <P id="lose" act={lose} v={{ id: 'd1' }} /><P id="lose2" act={lose} v={{ id: 'd2' }} o={{ note: 'Too dear' }} /><P id="brand" act={piece} v={{ id: 'i1' }} /><P id="brandcard" act={talk} v={{ id: 'i2' }} /><P id="pay" act={pays} v={{ id: 'y1' }} /><P id="bulk" act={many} v={{ ids: ['1', '2', '3'] }} /><P id="file" act={down} v={{ q: 'x' }} />
    </div></Host>, answers: {
      'GET /creators': { data: [R1, { id: 'b', name: 'Omar' }], meta: { next: null, total: 2 } }, 'POST /creators/slow': 'pending', 'POST /creators/nope': { status: 409, detail: 'changed' }, 'POST /creators/held': { body: { success: false, held_for_approval: true, pending_action_id: 'sub1', detail: 'Sent for approval.', submission: { id: 'sub1', title: 'Change Sara' } }, status: 202 },
      'POST /proposals/p1/send/preview': { data: cardOf({ confirm: 'one' }) }, 'POST /proposals/p1/send': [{ status: 409, code: 'confirm', detail: 'It moved.', current: cardOf({ confirm: 'two' }) }, { data: R1 }], 'POST /proposals/p2/send/preview': { data: cardOf({ message: { to: [] } }) }, 'POST /proposals/p3/send/preview': { status: 503, detail: 'Busy' },
      'POST /creators/q1/quiet': [{ status: 409, code: 'confirm', detail: 'Check first.', current: cardOf({ message: null, confirm: 'seen' }) }, { data: R1 }], 'POST /lists/l1/delete/preview': { data: cardOf({ message: null }) }, 'POST /lists/l1/delete': { data: R1 },
      'POST /approvals/s1/approve': { data: { state: 'scheduled' }, meta: { undo: { id: 'u1', seconds: 8 } } as never }, 'POST /undo/u1': { data: {} }, 'POST /approvals/s2/approve': { data: {} }, 'POST /approvals/s3/approve': [{ status: 409, code: 'changed_since', detail: 'This changed.', current: cardOf({ message: null, confirm: 'newer' }) }, { data: {} }],
      'POST /log/entries': { data: R1 }, 'POST /creators/off': 'offline', 'POST /deals/d1/lose': { data: R1 }, 'POST /deals/d2/lose': { data: R1 }, 'POST /brand/review/i1/approve': { data: { state: 'scheduled' }, meta: { undo: { id: 'b1' } } as never }, 'POST /brand/undo/b1': { data: {} },
      'POST /brand/review/i2/talk': [{ status: 409, code: 'confirm', detail: 'Check.', current: { ...cardOf({ message: null, title: 'Talk to us' }), before: { cost_reel_aed_cents: 1 }, after: { cost_reel_aed_cents: 2 }, money: { cost: { total_cents: 5 } } } }, { data: R1 }],
      'POST /payables/y1/pay/preview': { data: cardOf({ title: 'Pay Sara', money: { cost: { total_cents: 9_000_000, lines: [{ label: 'Reel', cents: 9_000_000 }] } }, message: { to: [], body: 'It is on its way' } }) }, 'POST /payables/y1/pay': { data: R1 },
      'POST /lists/add': { data: { done: 2, refused: [{ id: '3', name: 'Omar Khalil', why: 'Off lists' }] } }, 'GET /creators/export/rows': { file: 'name\nSara', type: 'text/csv' } as never,
    } },
    long: { alone: true, render: () => <Host><Long /></Host>, answers: { 'POST /clients/c1': { data: { id: 'c1', name: 'Changed' } } } },
    today: { alone: true, render: () => <Today /> },
    failed: { alone: true, render: () => <Host><Rows /></Host>, answers: { 'GET /creators': { status: 500, detail: 'Not now.' } } },
    unreached: { alone: true, render: () => <Host><Rows /></Host>, answers: { 'GET /creators': 'offline' } },
    clock: { alone: true, render: () => <Clock /> },
  },
} satisfies AnyStoryFile
