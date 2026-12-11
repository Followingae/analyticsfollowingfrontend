/**
 * Dev fixtures for the selection tray and pricing requests, behind fixturesOn() only.
 * Seeded like the Pizza Hut demo: three creators in the tray and one request in each status.
 * ?scene=trayempty starts with an empty tray.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { PricingDetail, PricingStatus, SelectedCreator } from './ssSelection'

const SCENE = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('scene')
const av = (i: number) => `https://i.pravatar.cc/240?img=${i}`
export const CREATORS: Record<string, Omit<SelectedCreator, 'source' | 'added_at'>> = {
  'cr-1': { profile_id: 'cr-1', username: 'dxb.slice.diaries', full_name: 'Sara M.', avatar: av(12), followers: 86000 },
  'cr-2': { profile_id: 'cr-2', username: 'cheeseful.layla', full_name: 'Layla K.', avatar: av(32), followers: 42000 },
  'cr-3': { profile_id: 'cr-3', username: 'omar.on.the.go', full_name: 'Omar A.', avatar: av(53), followers: 64000 },
  'cr-4': { profile_id: 'cr-4', username: 'friday.feast.fam', full_name: 'Noor H.', avatar: av(45), followers: 15000 },
  'cr-5': { profile_id: 'cr-5', username: 'the.kebab.king', full_name: 'Khalid R.', avatar: av(59), followers: 128000 },
  'cr-6': { profile_id: 'cr-6', username: 'mo_eats_uae', full_name: 'Mohammed S.', avatar: av(68), followers: 210000 },
  'cr-7': { profile_id: 'cr-7', username: 'lina.bites', full_name: 'Lina', avatar: av(20), followers: 38000 },
  'cr-8': { profile_id: 'cr-8', username: 'rana.eats.dxb', full_name: 'Rana', avatar: av(25), followers: 52000 },
  'cr-9': { profile_id: 'cr-9', username: 'hessa.cooks', full_name: 'Hessa', avatar: av(47), followers: 23000 },
  'cr-10': { profile_id: 'cr-10', username: 'mira.k.food', full_name: 'Mira', avatar: av(44), followers: 71000 },
  'cr-11': { profile_id: 'cr-11', username: 'yasmin.snacks', full_name: 'Yasmin', avatar: av(41), followers: 19000 },
  'cr-12': { profile_id: 'cr-12', username: 'dxb.food.run', full_name: 'Faisal', avatar: av(14), followers: 120000 },
}
let tray: SelectedCreator[] = SCENE === 'trayempty' ? [] : (['cr-7', 'cr-9', 'cr-10'] as const).map((id, k) => ({ ...CREATORS[id], source: (['match', 'competitor', 'mention'] as const)[k], added_at: '2026-12-10T10:00:00+04:00' }))
const trayOut = () => ({ items: tray, count: tray.length })

const SELL: Record<string, Record<string, number>> = {
  'cr-1': { reel: 650000, story: 180000, post: 420000 }, 'cr-2': { reel: 380000, story: 120000, post: 260000 },
  'cr-3': { reel: 520000, story: 150000, post: 340000 }, 'cr-4': { reel: 160000, story: 60000, post: 110000 },
  'cr-5': { reel: 980000, story: 260000, post: 640000 }, 'cr-6': { reel: 1450000, story: 380000, post: 900000 },
}
const lbl = (c: number) => Math.round(c / 100).toLocaleString('en-US')
function quote(items: PricingDetail['items']) {
  const rows = items.flatMap((i) => Object.entries(i.deliverables).filter(([, q]) => q).map(([d, q]) => {
    const unit = SELL[i.profile_id]?.[d] ?? 200000
    return { profile_id: i.profile_id, username: i.username, avatar: i.avatar, deliverable: d, qty: q!, unit_sell_cents: unit, unit_label: lbl(unit), total_cents: unit * q!, total_label: lbl(unit * q!) }
  }))
  const total = rows.reduce((a, r) => a + r.total_cents, 0)
  return { rows, total_cents: total, total_label: lbl(total), proposal_id: 'prop-1' }
}
function mk(id: string, status: PricingStatus, created: string, ids: string[], dl: Record<string, number>): PricingDetail {
  const items = ids.map((p) => ({ profile_id: p, deliverables: dl, month: '2027-01', usage_rights: 'organic_30d' as const, notes: null, username: CREATORS[p].username, avatar: CREATORS[p].avatar, followers: CREATORS[p].followers }))
  const t = new Date(created).getTime()
  const iso = (h: number) => new Date(t + h * 3600e3).toISOString()
  return {
    id, status, created_at: created, accepted_at: status === 'accepted' ? iso(30) : null, declined_at: status === 'declined' ? iso(28) : null,
    decline_reason: status === 'declined' ? 'Over budget this month' : null, expected_by: iso(24), expected_reply_hours: 24, note: null, items,
    quote: ['quote_ready', 'accepted', 'declined'].includes(status) ? quote(items) : null,
    booking: status === 'accepted' ? { state: 'booking', line: 'Our team is booking these creators and will confirm dates with you.' } : null,
    can_accept: status === 'quote_ready', can_decline: status === 'quote_ready',
    timeline: [{ at: created, event: 'Sent to Following' }, ...(['quote_ready', 'accepted', 'declined'].includes(status) ? [{ at: iso(20), event: 'Quote ready' }] : []),
      ...(status === 'accepted' ? [{ at: iso(30), event: 'Accepted' }] : []), ...(status === 'declined' ? [{ at: iso(28), event: 'Declined' }] : [])],
  }
}
const reqs: PricingDetail[] = [
  mk('pr-5', 'sent', '2026-12-11T08:10:00+04:00', ['cr-4', 'cr-6'], { reel: 1, story: 2 }),
  mk('pr-4', 'in_progress', '2026-12-10T15:30:00+04:00', ['cr-5'], { reel: 2 }),
  mk('pr-3', 'quote_ready', '2026-12-08T11:00:00+04:00', ['cr-1', 'cr-2', 'cr-3'], { reel: 1, story: 2 }),
  mk('pr-2', 'accepted', '2026-11-24T09:00:00+04:00', ['cr-2', 'cr-4'], { reel: 1, post: 1 }),
  mk('pr-1', 'declined', '2026-11-12T13:00:00+04:00', ['cr-6'], { reel: 2, story: 3 }),
]

export function selectionFixture(p: string, method: string, body: any): any {
  if (p === '/ss/selection') {
    if (method === 'GET') return trayOut()
    if (method === 'POST') {
      for (const id of body.profile_ids || []) if (!tray.some((t) => t.profile_id === id)) {
        const c = CREATORS[id] || { profile_id: id, username: id, full_name: null, avatar: null, followers: null }
        tray.push({ ...c, source: body.source, added_at: new Date().toISOString() })
      }
      return trayOut()
    }
    if (method === 'DELETE') { tray = []; return trayOut() }
  }
  const sel = p.match(/^\/ss\/selection\/(.+)$/)
  if (sel && method === 'DELETE') { tray = tray.filter((t) => t.profile_id !== sel[1]); return trayOut() }
  if (p === '/ss/pricing-requests') {
    if (method === 'POST') {
      const id = `pr-${reqs.length + 1}`
      const items = (body.items || []).map((i: any) => ({ ...i, username: CREATORS[i.profile_id]?.username ?? i.profile_id, avatar: CREATORS[i.profile_id]?.avatar ?? null, followers: CREATORS[i.profile_id]?.followers ?? null }))
      const d = mk(id, 'sent', new Date().toISOString(), [], {}); d.items = items; d.note = body.note || null
      reqs.unshift(d); tray = []
      return { id, status: 'sent', expected_by: d.expected_by, expected_reply_hours: 24, count: 0 }
    }
    return { items: reqs.map((r) => ({ id: r.id, status: r.status, created_at: r.created_at, expected_by: r.expected_by, creators_count: r.items.length })) }
  }
  const m = p.match(/^\/ss\/pricing-requests\/([^/]+)(\/accept|\/decline)?$/)
  if (m) {
    const r = reqs.find((x) => x.id === m[1]); if (!r) throw Object.assign(new Error('Pricing request not found'), { status: 404 })
    if (m[2] === '/accept') { Object.assign(r, { status: 'accepted', accepted_at: new Date().toISOString(), can_accept: false, can_decline: false, booking: { state: 'booking', line: 'Our team is booking these creators and will confirm dates with you.' } }); r.timeline.push({ at: r.accepted_at!, event: 'Accepted' }) }
    if (m[2] === '/decline') { Object.assign(r, { status: 'declined', declined_at: new Date().toISOString(), decline_reason: body?.reason || null, can_accept: false, can_decline: false }); r.timeline.push({ at: r.declined_at!, event: 'Declined' }) }
    return r
  }
  return undefined
}
