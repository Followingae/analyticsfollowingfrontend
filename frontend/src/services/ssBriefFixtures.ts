/**
 * Dev fixtures for briefs depth, behind fixturesOn() only: one brief per stage, a quote at sell
 * prices on the quote-ready one, versions, comments, the draft job and the section fill job.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Section, SectionKey, Stage } from './ssBriefs'

const av = (i: number) => `https://i.pravatar.cc/240?img=${i}`
const lbl = (c: number) => Math.round(c / 100).toLocaleString('en-US')
const FULL: Record<string, any> = {
  campaign: { name: 'Hot Honey launch', product: 'Hot Honey Pepperoni', objectives: ['launch', 'awareness'], key_messages: 'New hot honey drizzle on the classic pepperoni.\nOnly for January.' },
  audience: { markets: ['UAE'], cities: 'Dubai, Abu Dhabi, Sharjah', age_ranges: ['18-24', '25-34'], genders: ['women', 'men'], languages: ['English', 'Arabic'] },
  platforms: ['instagram'],
  deliverables: [{ platform: 'instagram', format: 'reel', quantity: 1 }, { platform: 'instagram', format: 'story', quantity: 3 }],
  creators: { tiers: ['micro'], categories: ['Food', 'Family'], count: 6, liked_handles: ['@cheeseful.layla', '@dxb.slice.diaries'] },
  timeline: { proposal_by: '2026-12-18', live_from: '2027-01-05', live_to: '2027-01-25', dates_firm: true },
  compensation: { mode: 'paid', budget_aed: 30000, budget_kind: 'campaign' },
  content: { dos: 'Show the drizzle in the first 3 seconds.\nTag @pizzahutuae and use #HotHoneyUAE.', donts: 'No competitor logos.\nNo delivery app screens.', tones: ['Fun', 'Warm'], styles: ['Mukbang / taste test', 'Honest review'], references: ['Their Ramadan family Reel'] },
  tagging: { accounts: ['@pizzahutuae'], hashtags: ['#HotHoneyUAE'], collab_post: true },
}
function sections(a: Record<string, any>): Section[] {
  const cnt: Record<string, number> = {}
  for (const d of a.deliverables || []) cnt[d.format] = (cnt[d.format] || 0) + (d.quantity || 1)
  const b = a.compensation?.budget_aed
  const band = b == null ? null : b < 5000 ? 'Under 5,000' : b < 20000 ? '5,000 to 20,000' : b < 50000 ? '20,000 to 50,000' : 'Over 50,000'
  return [
    { key: 'objective', label: 'Objective', complete: !!(a.campaign?.objectives || a.campaign?.name), data: { campaign: a.campaign } },
    { key: 'audience', label: 'Audience', complete: !!(a.audience?.markets || a.audience?.age_ranges), data: { audience: a.audience } },
    { key: 'deliverables', label: 'Deliverables', complete: !!a.deliverables, data: { platforms: a.platforms, deliverables: a.deliverables, counts: cnt } },
    { key: 'creators', label: 'Creators', complete: !!(a.creators?.tiers || a.creators?.liked_handles), data: { creators: a.creators } },
    { key: 'timeline', label: 'Timeline', complete: !!a.timeline?.live_from, data: { timeline: a.timeline } },
    { key: 'budget', label: 'Budget', complete: !!(a.compensation?.budget_aed || a.compensation?.mode), data: { compensation: a.compensation, band } },
    { key: 'dos_donts', label: 'Do and don\'t', complete: !!(a.content?.dos || a.content?.donts), data: { content: { dos: a.content?.dos, donts: a.content?.donts, tones: a.content?.tones, styles: a.content?.styles } } },
    { key: 'assets', label: 'Assets', complete: !!(a.content?.references || a.tagging?.hashtags), data: { content: { references: a.content?.references, guidelines_link: a.content?.guidelines_link }, tagging: a.tagging } },
  ]
}
const pick = (keys: string[]) => Object.fromEntries(keys.map((k) => [k, FULL[k]]))
const BRIEFS: { id: string; title: string; stage: Stage; answers: Record<string, any>; created: string; sent: string | null; creators: number }[] = [
  { id: 'b1', title: 'Hot Honey launch', stage: 'draft', answers: pick(['campaign', 'audience', 'platforms', 'deliverables', 'creators', 'compensation']), created: '2026-12-09T10:00:00Z', sent: null, creators: 3 },
  { id: 'b2', title: 'Family Friday bundle', stage: 'sent', answers: FULL, created: '2026-12-06T09:00:00Z', sent: '2026-12-10T08:00:00Z', creators: 5 },
  { id: 'b3', title: 'Match night deals', stage: 'quote_ready', answers: FULL, created: '2026-11-28T09:00:00Z', sent: '2026-11-30T12:00:00Z', creators: 4 },
  { id: 'b4', title: 'Stuffed crust is back', stage: 'approved', answers: FULL, created: '2026-11-12T09:00:00Z', sent: '2026-11-14T12:00:00Z', creators: 6 },
  { id: 'b5', title: 'National Day feast', stage: 'live', answers: FULL, created: '2026-11-01T09:00:00Z', sent: '2026-11-03T12:00:00Z', creators: 8 },
  { id: 'b6', title: 'Back to school lunch', stage: 'done', answers: FULL, created: '2026-08-20T09:00:00Z', sent: '2026-08-22T12:00:00Z', creators: 6 },
]
const QUOTE = [['cheeseful.layla', 'cr-2', 32, 'reel', 1, 380000], ['cheeseful.layla', 'cr-2', 32, 'story', 3, 106400], ['dxb.slice.diaries', 'cr-1', 12, 'reel', 1, 650000],
  ['omar.on.the.go', 'cr-3', 53, 'reel', 1, 520000], ['omar.on.the.go', 'cr-3', 53, 'story', 2, 140000], ['friday.feast.fam', 'cr-4', 45, 'post', 1, 180000]] as const
const comments: Record<string, any[]> = { b3: [{ id: 'c1', author: 'sara@pizzahut.ae', text: 'Can we swap one story for a carousel?', at: '2026-12-01T09:12:00Z' }, { id: 'c2', author: 'Following team', text: 'Yes, same price. We noted it on the quote.', at: '2026-12-01T11:40:00Z' }] }

const pct = (s: Section[]) => Math.round((s.filter((x) => x.complete).length / s.length) * 100)
function deep(id: string) {
  const i = BRIEFS.findIndex((b) => b.id === id)
  if (i < 0) throw Object.assign(new Error('Brief not found'), { status: 404 })
  const b = BRIEFS[i]; const secs = sections(b.answers)
  const quote = ['quote_ready', 'approved', 'live', 'done'].includes(b.stage) ? (() => {
    const rows = QUOTE.map(([u, pid, a, d, q, unit]) => ({ profile_id: pid, username: u, avatar: av(a), deliverable: d, qty: q, unit_sell_cents: unit, unit_label: lbl(unit), total_cents: unit * q, total_label: lbl(unit * q) }))
    const t = rows.reduce((s, r) => s + r.total_cents, 0); return { rows, total_cents: t, total_label: lbl(t), proposal_id: 'p-' + id }
  })() : null
  const tl = [{ at: b.created, event: 'Started' }, { at: b.created, event: 'Version 1 saved, AI draft' }]
  if (b.stage === 'draft') tl.push({ at: '2026-12-10T14:00:00Z', event: 'Version 2 saved by sara@pizzahut.ae' })
  if (b.sent) tl.push({ at: b.sent, event: 'Sent to Following' })
  if (quote) tl.push({ at: new Date(+new Date(b.sent!) + 20 * 3600e3).toISOString(), event: 'Quote ready' })
  if (['approved', 'live', 'done'].includes(b.stage)) tl.push({ at: new Date(+new Date(b.sent!) + 40 * 3600e3).toISOString(), event: 'Quote accepted' })
  return { brief: { id: b.id, title: b.title, status: b.stage === 'draft' ? 'draft' : 'submitted', stage: b.stage, answers: b.answers, created_at: b.created, submitted_at: b.sent,
      plan_items: [{ id: 'pi1', date: '2027-01-08', time: '19:00', type: 'reel', title: 'Hot honey first bite' }],
      creators: QUOTE.slice(0, b.creators > 3 ? 4 : 3).filter((x, k, a) => a.findIndex((y) => y[0] === x[0]) === k).map(([u, pid, a]) => ({ profile_id: pid, username: u, avatar_url: av(a) })) },
    sections: secs, completeness_pct: pct(secs), versions_count: b.stage === 'draft' ? 2 : 1, quote, timeline: tl,
    nav: { prev: i > 0 ? BRIEFS[i - 1].id : null, next: i < BRIEFS.length - 1 ? BRIEFS[i + 1].id : null }, comments: comments[id] || [] }
}

let polls = 0; let fill: { id: string; key: SectionKey } | null = null; let fillPolls = 0
function draftJob() {
  polls++; const all = sections(FULL); const shown = Math.max(0, Math.min(all.length, polls - 2))
  const done = polls >= 3 + all.length / 2
  const st = (k: number) => (polls > k + 1 ? 'done' : polls === k + 1 ? 'active' : 'todo')
  return { id: 'job-brief', kind: 'brief', status: done ? 'done' : 'running', progress: done ? 100 : Math.min(95, polls * 12),
    steps: [{ key: 'reading_sources', label: 'Reading your plan and creators', state: st(0), detail: polls > 1 ? '1 planned post, 3 creators' : null },
      { key: 'drafting', label: 'Drafting each section', state: done ? 'done' : polls >= 2 ? 'active' : 'todo', detail: null },
      { key: 'composing', label: 'Writing the brief', state: done ? 'done' : 'todo', detail: null }],
    partial: all.slice(0, done ? all.length : Math.min(all.length, shown * 2)).map((s) => ({ kind: 'section', ...s })), result: done ? { brief_id: 'b1', completeness_pct: 75 } : null, error: null, credits_charged: done ? 20 : 0 }
}
function fillJob() {
  fillPolls++; const done = fillPolls >= 3
  if (done && fill) { const b = BRIEFS.find((x) => x.id === fill!.id); if (b) { const k = fill.key; const src = k === 'timeline' ? ['timeline'] : k === 'dos_donts' || k === 'assets' ? ['content', 'tagging'] : k === 'budget' ? ['compensation'] : k === 'objective' ? ['campaign'] : [k]; src.forEach((s) => { b.answers[s] = FULL[s] }) } }
  const sec = fill ? sections(BRIEFS.find((x) => x.id === fill!.id)!.answers).find((s) => s.key === fill!.key) : null
  return { id: 'job-fill', kind: 'brief_section', status: done ? 'done' : 'running', progress: done ? 100 : fillPolls * 30,
    steps: [{ key: 'filling', label: 'Filling the section', state: done ? 'done' : 'active', detail: sec?.label || null }],
    partial: done && sec ? [{ kind: 'section', ...sec }] : [], result: done ? { brief_id: fill?.id, section: sec } : null, error: null, credits_charged: 0 }
}

export function briefFixture(p: string, method: string, body: any): any {
  if (p === '/ss/briefs/board') {
    const board: Record<string, any[]> = { draft: [], sent: [], quote_ready: [], approved: [], live: [], done: [] }
    for (const b of BRIEFS) board[b.stage].push({ id: b.id, title: b.title, status: b.stage, stage: b.stage, created_at: b.created, submitted_at: b.sent, creators_count: b.creators, plan_items_count: b.stage === 'draft' ? 1 : 3 })
    return { board, counts: Object.fromEntries(Object.entries(board).map(([k, v]) => [k, v.length])), order: BRIEFS.map((b) => b.id) }
  }
  if (p === '/ss/briefs/draft' && method === 'POST') { polls = 0; return { job_id: 'job-brief', cost: 20 } }
  if (p === '/ss/jobs/job-brief') return draftJob()
  if (p === '/ss/jobs/job-fill') return fillJob()
  let m = p.match(/^\/ss\/briefs\/(b\d)\/sections\/(\w+)\/fill$/)
  if (m && method === 'POST') { fill = { id: m[1], key: m[2] as SectionKey }; fillPolls = 0; return { job_id: 'job-fill' } }
  m = p.match(/^\/ss\/briefs\/(b\d)\/versions$/)
  if (m) return { items: [{ n: 2, who: 'sara@pizzahut.ae', note: null, at: '2026-12-10T14:00:00Z', completeness_pct: 75 }, { n: 1, who: null, note: 'AI draft', at: '2026-12-09T10:00:00Z', completeness_pct: 50 }] }
  m = p.match(/^\/ss\/briefs\/(b\d)\/versions\/(\d+)$/)
  if (m) { const a = m[2] === '1' ? pick(['campaign', 'audience', 'deliverables', 'platforms']) : BRIEFS.find((b) => b.id === m![1])!.answers; return { n: +m[2], who: null, note: m[2] === '1' ? 'AI draft' : null, at: '2026-12-09T10:00:00Z', completeness_pct: 50, answers: a, sections: sections(a) } }
  m = p.match(/^\/ss\/briefs\/(b\d)\/comments$/)
  if (m && method === 'POST') { (comments[m[1]] ||= []).push({ id: `c${Date.now()}`, author: 'you', text: body.text, at: new Date().toISOString() }); return { items: comments[m[1]] } }
  m = p.match(/^\/ss\/briefs\/(b\d)\/accept$/)
  if (m && method === 'POST') { const b = BRIEFS.find((x) => x.id === m![1]); if (b) b.stage = 'approved'; return deep(m[1]) }
  m = p.match(/^\/ss\/briefs\/(b\d)$/)
  if (m && method === 'GET') return deep(m[1])
  return undefined
}
