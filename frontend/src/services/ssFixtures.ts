import { foodPic, LOGO } from './ssFixtureMedia'
/**
 * Development fixtures for the self-serve modules, behind fixturesOn() only (off by default).
 *
 * This is a small in-memory stand-in for the backend: it answers the REAL routes of
 * /api/v1/ss/* (selfserve_routes.py, contract v1 + 6fb6977) with the `data` part of the
 * real responses, so fixture renders go through the same adapters (ssAdapt.ts) as live data.
 * The team is the demo brand Pizza Hut. Every handle and number below is made up.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const day = (d: Date) => d.toISOString().slice(0, 10)
const av = (i: number) => `https://i.pravatar.cc/240?img=${i}`
const pic = (s: string, _w?: number, _h?: number) => foodPic(s) // eslint-disable-line @typescript-eslint/no-unused-vars

const COSTS = { ai_monthly: 80, mentions_monthly: 80, competitors_monthly: 100 }
const LABELS: Record<string, string> = { account: 'Account Intelligence', mentions: 'Free mentions', competitors: 'Competitors',
  planner: 'Content Planner', match: 'Creator Match', briefs: 'Briefs' }

let balance = 820
const subs: Record<string, { status: string; renews_at: string | null }> = {
  account: { status: 'on', renews_at: '2027-01-10T00:00:00+00:00' },
  mentions: { status: 'on', renews_at: '2027-01-10T00:00:00+00:00' },
  competitors: { status: 'off', renews_at: null },
}

/* Review: ?acct=managed is a managed client: agreement, no credits until they top up, modules off. */
const MANAGED = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('acct') === 'managed'
if (MANAGED) { balance = 0; subs.account.status = 'off'; subs.mentions.status = 'off' }
/* Review: ?scene=store is a brand with no credits and only Account Intelligence on. */
if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('scene') === 'store') {
  balance = 0; subs.mentions.status = 'off'; subs.mentions.renews_at = null; subs.competitors.status = 'off'; subs.competitors.renews_at = null
}
function modulesState(): any[] {
  return Object.keys(LABELS).map((key) => {
    const monthly = key in subs
    const s = monthly ? subs[key] : { status: 'on', renews_at: null }
    return {
      key, label: LABELS[key], kind: monthly ? 'monthly' : 'per_use', status: s.status,
      monthly_credits: monthly ? COSTS[({ account: 'ai_monthly', mentions: 'mentions_monthly', competitors: 'competitors_monthly' } as const)[key as 'account']] : null,
      renews_at: s.status === 'on' ? s.renews_at : null, paused_reason: null,
      new_count: key === 'mentions' ? 3 : key === 'planner' ? plan.filter((p) => p.status === 'draft').length : 0,
      next_action: ({ account: 'Open your report', mentions: 'Review new mentions', competitors: 'Pick your competitors', planner: 'Review your drafts',
        match: 'Run a new search', briefs: 'Finish your draft' } as Record<string, string>)[key],
    }
  })
}
const nextCharge = () => modulesState().reduce((a, m) => a + (m.status === 'on' ? m.monthly_credits || 0 : 0), 0)

/* ── Account Intelligence ─────────────────────────────────────────────── */

/* ?scene=firstrun: nothing connected yet. ?scene=connecting: reading, then the report lands. */
const SCENE = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('scene')
let link = SCENE === 'firstrun' ? { state: 'idle', handle: '', posts_read: 0, posts_target: 60 }
  : SCENE === 'connecting' ? { state: 'reading', handle: 'pizzahutuae', posts_read: 12, posts_target: 60 }
  : { state: 'ready', handle: 'pizzahutuae', posts_read: 60, posts_target: 60 }
if (SCENE === 'connecting') {
  const t = setInterval(() => {
    link = { ...link, posts_read: Math.min(60, link.posts_read + 8) }
    if (link.posts_read >= 60) { link = { ...link, state: 'ready' }; clearInterval(t) }
  }, 1500)
}
const report = {
  handle: 'pizzahutuae', generated_at: '2026-12-09T08:00:00+00:00', version: 1,
  profile: { full_name: 'Pizza Hut UAE', followers: 214000, following: 180, posts_count: 2140, avatar_url: LOGO.pizzahutuae },
  summary: { followers: 214000, posts: 60, engagement_rate: 1.84, posts_per_week: 3.5, median_views: 18200 },
  headline_insights: [
    { key: 'best_format', title: 'Reels work best for you', line: 'Reels average 2.6% engagement.', value: 2.6, unit: '%' },
    { key: 'lift_collab', title: 'Posts with a creator tagged lift you 41%', line: 'Posts with another account tagged get 41% more engagement than the rest.', value: 41, unit: '%' },
    { key: 'best_time', title: 'Post on Tuesday around 21:00', line: 'That slot beats your average by 38%.', value: 38, unit: '%' },
  ],
  best_time: { timezone: 'Asia/Dubai', top_slots: [{ day: 'Tuesday', hour: 21, lift_pct: 38 }, { day: 'Thursday', hour: 20, lift_pct: 29 }],
    grid: Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) =>
      Math.round(Math.max(0, Math.min(1, (h >= 18 && h <= 22 ? 0.7 : h >= 11 && h <= 14 ? 0.45 : 0.12) + (d === 1 ? 0.25 : 0) - Math.abs(21 - h) * 0.01)) * 1000) / 1000)) },
  best_day: { day: 'Tuesday', lift_pct: 22 },
  format_mix: [
    { type: 'reel', count: 28, share: 0.467, avg_engagement_rate: 2.6, avg_views: 18200 },
    { type: 'carousel', count: 18, share: 0.3, avg_engagement_rate: 1.9, avg_views: null },
    { type: 'post', count: 14, share: 0.233, avg_engagement_rate: 1.1, avg_views: null },
    { type: 'story', count: 0, share: 0, avg_engagement_rate: null, avg_views: null, note: 'Stories appear after Instagram approval' },
  ],
  top_posts: Array.from({ length: 6 }, (_, i) => ({ shortcode: `PH${i}xYz`, url: '#', type: ['reel', 'carousel', 'post'][i % 3],
    thumbnail_url: pic(`ph${i}`, 400, 500), posted_at: `2026-11-1${i}T18:00:00+00:00`, likes: 2100 - i * 200, comments: 80 - i * 6,
    views: i % 3 === 0 ? 32000 - i * 3500 : null, engagement_rate: 3.1 - i * 0.2 })),
  what_lifts: [
    { key: 'collab', label: 'Posts with another account tagged', lift_pct: 41, line: 'Creator collabs get 41% more engagement.' },
    { key: 'reel', label: 'Reels', lift_pct: 33, line: 'Reels beat your other formats by a third.' },
    { key: 'question', label: 'Captions that ask a question', lift_pct: 17, line: 'A question in the caption brings more comments.' },
  ],
  changes_since_last: [{ metric: 'followers', label: 'Followers', before: 209000, after: 214000, delta_pct: 2.4 },
    { metric: 'engagement_rate', label: 'Engagement rate', before: 1.62, after: 1.84, delta_pct: 13.6 }],
  history: [{ id: 'r3', generated_at: '2026-12-09T08:00:00+00:00', followers: 214000, engagement_rate: 1.84 },
    { id: 'r2', generated_at: '2026-11-09T08:00:00+00:00', followers: 209000, engagement_rate: 1.62 }],
}

/* ── Free mentions ────────────────────────────────────────────────────── */

const MENTIONERS = ['dxb.slice.diaries', 'cheeseful.layla', 'abudhabi.eats.out', 'friday.feast.fam', 'omar.on.the.go', 'sharjah.snacks',
  'pizza.nights.uae', 'mira.makes.dinner', 'the.hungry.hamad']
const mentionItems = MENTIONERS.map((u, i) => ({
  id: `m${i}`, shortcode: `M${i}abc`, url: '#', type: ['reel', 'post', 'reel', 'story', 'carousel', 'reel', 'post', 'reel', 'story'][i],
  posted_at: `2026-12-${String(1 + i).padStart(2, '0')}T19:00:00+00:00`, caption: 'Friday pizza night', likes: 900 + i * 120, comments: 40 + i, views: null,
  media_url: pic(`men${i}`), est_value_cents: [600000, 300000, 900000, 120000, 450000, 200000, 90000, 250000, 400000][i],
  est_value_label: null as string | null, status: i === 0 ? 'asked' : 'new',
  creator: { username: u, full_name: null, avatar_url: av(i + 10), followers: [86000, 42000, 120000, 15000, 64000, 23000, 9800, 31000, 54000][i],
    profile_id: `pm${i}`, in_our_network: i % 2 === 0 },
}))

/* ── Competitors ──────────────────────────────────────────────────────── */

const RIVALS = [['dominos.uae.demo', "Domino's"], ['papajohns.uae.demo', 'Papa Johns'], ['shakeshack.demo', 'Shake Shack']]
let compSet: any = SCENE === 'compnone' || SCENE === 'firstrun' ? null : { id: 'cs1', status: 'ready', built_at: '2026-12-04T08:00:00Z', next_refresh_at: '2026-12-17T00:00:00+00:00', steps: [], error: null }
if (compSet) subs.competitors.status = 'on'
if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('scene') === 'store' || MANAGED) { compSet = null; subs.competitors.status = 'off' }
const steps = (active: string | null) => [['profiles', 'Reading rival profiles'], ['posts', 'Reading their posts'],
  ['creators', 'Finding the creators who post for them'], ['share', 'Working out share of voice']].map(([key, label], i, all) => {
  const ai = active ? all.findIndex((x) => x[0] === active) : all.length
  return { key, label, state: i < ai ? 'done' : i === ai ? 'active' : 'todo' }
})
function competitorsData(): any {
  if (!compSet) return { set: null, share_of_voice: [], rivals: [], their_creators: [], gaps: [] }
  if (compSet.status === 'building') return { set: compSet, share_of_voice: [], rivals: [], their_creators: [], gaps: [] }
  return {
    set: compSet,
    share_of_voice: [
      { username: RIVALS[0][0], logo_url: LOGO.dominosuae, is_you: false, creator_posts: 31, creators: 18, share: 0.31 },
      { username: 'pizzahutuae', logo_url: LOGO.pizzahutuae, is_you: true, creator_posts: 22, creators: 14, share: 0.22 },
      { username: RIVALS[1][0], logo_url: LOGO.papajohnsuae, is_you: false, creator_posts: 18, creators: 11, share: 0.18 },
      { username: RIVALS[2][0], logo_url: LOGO.shakeshackme, is_you: false, creator_posts: 14, creators: 9, share: 0.14 },
    ],
    rivals: RIVALS.map(([u, n], i) => ({ username: u, full_name: n, logo_url: [LOGO.dominosuae, LOGO.papajohnsuae, LOGO.shakeshackme][i], followers: [412000, 168000, 96000][i],
      posts_per_week: [9, 6, 4][i], creators_count: [18, 11, 9][i], creators_per_month: [9, 5, 3][i], rehire_rate: [0.42, 0.3, 0.25][i],
      format_mix: [{ type: 'reel', share: 0.6 }, { type: 'post', share: 0.4 }],
      top_posts: Array.from({ length: 3 }, (_, k) => ({ shortcode: `R${i}${k}`, url: '#', type: 'reel', thumbnail_url: pic(`r${i}${k}`, 300, 375), likes: 4000 - k * 500, views: 120000 - k * 20000 })) })),
    their_creators: ['lina.bites', 'rana.eats.dxb', 'dxb.food.run', 'hessa.cooks', 'mira.k.food', 'yasmin.snacks'].map((u, i) => ({
      profile_id: `pc${i}`, username: u, full_name: null, avatar_url: av(20 + i), followers: [86000, 42000, 120000, 15000, 64000, 23000][i],
      works_with: [[RIVALS[0][0]], [RIVALS[0][0], RIVALS[1][0]], [RIVALS[1][0]], [RIVALS[2][0]], [RIVALS[0][0]], [RIVALS[2][0], RIVALS[1][0]]][i],
      posts_for_them: 6 - (i % 4), in_our_network: i % 2 === 0 })),
    gaps: [{ key: 'creator_volume', rival: RIVALS[0][0], line: `${RIVALS[0][0]} gets about 9 creators posting a month. You get 5.` },
      { key: 'bookable', rival: null, line: '3 of their creators are in our network and can be booked through us.' }],
  }
}

/* ── Content Planner ──────────────────────────────────────────────────── */

const TITLES: [string, string, string][] = [
  ['reel', 'Cheese pull in the first second', 'Your reels that show the cheese pull first reach 64% more people.'],
  ['carousel', 'Five toppings, ranked', 'Carousels hold attention longest on your account.'],
  ['story', 'Behind the oven', 'Stories with a poll get twice the replies.'],
  ['post', 'New in this week', 'Tuesday 9 pm is your best hour.'],
  ['reel', 'Creator taste test', 'Posts made with a creator lift your reach 41%.'],
  ['carousel', 'Friday family box', 'Your best carousels show the deal on the first slide.'],
  ['reel', 'Ten second order', 'Short how-to reels are the format your rivals do not post.'],
  ['story', 'Ask the chef', 'Question stickers bring the most DMs.'],
]
function makePlan(months = 3): any[] {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const out: any[] = []
  let n = 0
  for (let m = 0; m < months; m++) {
    for (const d of [2, 5, 8, 11, 14, 17, 20, 23, 26, 28]) {
      const [type, title, why] = TITLES[n % TITLES.length]
      out.push({ id: `p${n}`, plan_id: 'pl1', date: day(new Date(start.getFullYear(), start.getMonth() + m, d)),
        time: ['21:00', '19:30', '12:00'][n % 3], type, title, caption: `${title}. Drafted by Following from what works on your account.`,
        why, status: n < 3 ? 'approved' : 'draft', brief_id: null })
      n++
    }
  }
  return out
}
let plan = makePlan()
let planMeta = { id: 'pl1', period: 'quarter', start: plan[0].date, end: plan[plan.length - 1].date, items_count: plan.length, created_at: '2026-12-01T00:00:00+00:00' }

/* ── Creator Match ────────────────────────────────────────────────────── */

const matchItems = ['slice.of.dubai', 'cheeseful.layla', 'abudhabi.eats.out', 'lina.bites', 'rana.eats.dxb', 'dxb.food.run', 'hessa.cooks', 'mira.k.food', 'yasmin.snacks']
  .map((u, i) => ({ profile_id: `cr${i}`, imd_id: `imd${i}`, username: u, full_name: null, avatar_url: av(30 + i),
    followers: [86000, 42000, 120000, 51000, 38000, 140000, 22000, 61000, 17000][i], engagement_rate: 3.2 - i * 0.2,
    location: i % 3 === 2 ? 'Sharjah' : 'Dubai', categories: [['Food'], ['Food', 'Family'], ['Lifestyle'], ['Food']][i % 4],
    score: 94 - i * 3, reasons: ['Audience 68% in the UAE', 'Posts food reels weekly', 'Mentioned you in December'].slice(0, 2 + (i % 2)),
    price: i % 3 === 0 ? null : { from_cents: 250000 + i * 50000, label: null, deliverable: 'reel' }, price_on_request: i % 3 === 0 }))

/* ── Briefs ───────────────────────────────────────────────────────────── */

const briefs: any[] = [
  { id: 'b1', status: 'quote_ready', created_at: '2026-12-08T09:00:00+00:00', submitted_at: '2026-12-08T10:00:00+00:00',
    answers: { campaign: { name: 'January creator push', background: 'More Friday orders from families.' } }, creators: matchItems.slice(0, 5), plan_items: plan.slice(0, 8) },
  { id: 'b2', status: 'sent', created_at: '2026-12-04T09:00:00+00:00', submitted_at: '2026-12-04T10:00:00+00:00',
    answers: { campaign: { name: 'Ramadan iftar boxes' } }, creators: matchItems.slice(0, 3), plan_items: plan.slice(0, 6) },
]
const briefOut = (b: any) => ({ brief: { id: b.id, title: b.answers?.campaign?.name || 'Untitled brief', status: b.status, answers: b.answers,
  composed: null, gaps: [], created_at: b.created_at, submitted_at: b.submitted_at,
  plan_items: (b.plan_items || []).map((p: any) => ({ id: p.id, date: p.date, time: p.time, type: p.type, title: p.title })),
  creators: (b.creators || []).map((c: any) => ({ profile_id: c.profile_id, username: c.username, avatar_url: c.avatar_url })) } })

/* ── Billing ──────────────────────────────────────────────────────────── */

let cancelAtEnd = false
const planList = (cur: string | null) => [['starter', 'Starter', 1500, 400], ['growth', 'Growth', 3500, 1200], ['pro', 'Pro', 7500, 3000]].map(([t, n, m, c]) => ({
  tier: t, name: n, monthly_aed: m, annual_aed: (m as number) * 10, annual_monthly_aed: Math.round(((m as number) * 10) / 12), credits: c, current: t === cur }))
const summary = () => MANAGED ? ({
  plan: { tier: 'managed', name: 'Managed', interval: null, status: 'active', price_aed: null, renews_at: '2027-03-31T00:00:00+00:00', cancel_at_period_end: false, legacy: false },
  credits: { balance, plan_allowance: 0, next_monthly_charge: 0, low: true },
  usage_by_module: [], modules: modulesState(), plans: planList(null),
  topups: [{ id: 'topup_500', credits: 500, price_aed: 499 }, { id: 'topup_1500', credits: 1500, price_aed: 1299 }],
  payment_method: null, has_stripe_customer: false,
}) : ({
  plan: { tier: 'growth', name: 'Growth', interval: 'monthly', status: 'active', price_aed: 3500, renews_at: '2027-01-10T00:00:00+00:00',
    cancel_at_period_end: cancelAtEnd, legacy: false },
  credits: { balance, plan_allowance: 1200, next_monthly_charge: nextCharge(), low: balance < nextCharge() },
  usage_by_module: [['account', 80, 1], ['mentions', 80, 1], ['competitors', 150, 1], ['planner', 100, 1], ['match', 40, 4], ['briefs', 20, 1]]
    .map(([m, cr, n]) => ({ module: m, label: LABELS[m as string], credits: cr, count: n })),
  modules: modulesState(),
  plans: planList('growth'),
  topups: [{ id: 'topup_500', credits: 500, price_aed: 499 }, { id: 'topup_1500', credits: 1500, price_aed: 1299 }],
  payment_method: { brand: 'visa', last4: '4242', exp_month: 8, exp_year: 2028 }, has_stripe_customer: true,
})
const ledger = { items: [
  { id: 1, created_at: '2026-12-09T09:00:00+00:00', type: 'spend', action: 'match_search', module: 'match', amount: -10, balance_after: 820, description: 'Creator Match search' },
  { id: 2, created_at: '2026-12-08T09:00:00+00:00', type: 'spend', action: 'brief_draft', module: 'briefs', amount: -20, balance_after: 830, description: 'Briefs: AI draft' },
  { id: 3, created_at: '2026-12-01T09:00:00+00:00', type: 'spend', action: 'planner_quarter', module: 'planner', amount: -100, balance_after: 850, description: 'Content Planner: a quarter' },
  { id: 4, created_at: '2026-12-01T00:00:00+00:00', type: 'earned', action: null, module: null, amount: 1200, balance_after: 950, description: 'Growth plan, December' },
] }

/* ── the router ───────────────────────────────────────────────────────── */

const short = (required: number) => Object.assign(new Error('insufficient'), { status: 402, detail: { error: 'insufficient_credits', required, balance } })
function spend(n: number) { if (balance < n) throw short(n); balance -= n }

/** Returns the `data` of the real response for a /ss/* path under /api/v1. */
const introSeen = new Set<string>()

export async function fixtureRaw(path: string, init: RequestInit = {}): Promise<any> {
  await wait(350)
  const method = (init.method || 'GET').toUpperCase()
  const body = init.body ? JSON.parse(String(init.body)) : {}
  const [p, qs] = path.split('?')
  const q = new URLSearchParams(qs || '')
  const { depthFixture } = await import('./ssDepthFixtures')
  const deep = depthFixture(p, q, method, body)
  if (deep !== undefined) return deep

  if (p === '/ss/intros') return { modules: Object.fromEntries(['account', 'mentions', 'competitors', 'planner', 'match', 'briefs'].map((m) => [m, { seen: introSeen.has(m), seen_by: null, seen_at: null }])) }
  const im = p.match(/^\/ss\/intros\/(\w+)$/)
  if (im && method === 'POST') { if (body.seen === false) introSeen.delete(im[1]); else introSeen.add(im[1]); return {} }
  if (p === '/ss/overview') {
    return { plan: { tier: 'growth', name: 'Growth' }, credits: { balance, next_monthly_charge: nextCharge(), low: balance < nextCharge() },
      modules: modulesState(), checklist: { connected: link.state !== 'idle', first_report: link.state === 'ready', tried_module: link.state === 'ready' },
      account: { handle: link.handle, state: link.state },
      upsell: { moment: 'mentions_repay', eyebrow: 'Free mentions', title: 'Pay them to post again?', line: '3 creators posted about you for free. We book them for you.', cta: 'Ask us to book them' } }
  }
  const mod = p.match(/^\/ss\/modules\/(\w+)(\/toggle)?$/)
  if (mod && method === 'POST') {
    const s = subs[mod[1]]
    if (!s) throw Object.assign(new Error('Only Account Intelligence, Free mentions and Competitors are switched on and off'), { status: 422 })
    let charged = 0
    if (body.on && s.status !== 'on') { charged = modulesState().find((m) => m.key === mod[1])!.monthly_credits; spend(charged); s.renews_at = '2027-01-10T00:00:00+00:00' }
    s.status = body.on ? 'on' : 'off'
    return { module: modulesState().find((m) => m.key === mod[1]), charged }
  }

  if (p === '/ss/account/status') return { connected: link.state !== 'idle', handle: link.handle || null, state: link.state, posts_read: link.posts_read, posts_target: link.posts_target,
    message: link.state === 'ready' ? 'Your report is ready.' : 'Reading your posts.', last_report_at: report.generated_at, avatar_url: LOGO.pizzahutuae, oauth_available: false }
  if (p === '/ss/account/connect') {
    link = { state: 'reading', handle: String(body.username || '').replace(/^@/, '').toLowerCase(), posts_read: 0, posts_target: 60 }
    setTimeout(() => { link = { ...link, posts_read: 30 } }, 2000)
    setTimeout(() => { link = { ...link, state: 'ready', posts_read: 60 } }, 4500)
    return { handle: link.handle, state: 'reading' }
  }
  if (p === '/ss/account/report') return report

  if (p === '/ss/mentions') return {
    summary: { count_this_month: 14, value_cents_this_month: 4_800_000, value_label: '48,000', total: 41, stories_saved: null,
      stories_note: 'Stories appear after Instagram approval', last_pulled_at: '2026-12-08T06:00:00+00:00', next_pull_at: '2026-12-15T06:00:00+00:00' },
    items: mentionItems }
  const mr = p.match(/^\/ss\/mentions\/(\w+)\/reuse-request$/)
  if (mr) { const m = mentionItems.find((x) => x.id === mr[1]); if (m) m.status = 'asked'; return { id: mr[1], status: 'asked' } }
  if (p === '/ss/mentions/invite') { const ids = body.mention_ids || []; mentionItems.forEach((m) => { if (ids.includes(m.id)) m.status = 'invited' }); return { invited: ids.length, request_id: 'rq1' } }

  if (p === '/ss/competitors/resolve') { const n = q.get('name') || 'Brand'; const u = n.toLowerCase().replace(/[^a-z0-9]/g, '') + '.uae'; return { best: { username: u, full_name: n, avatar_url: av(14), followers: 128000, reason: `Found for "${n}"` }, others: [] } }
  if (p === '/ss/competitors/suggest') return { items: [...RIVALS, ['pizzahut.ksa.demo', 'Pizza Hut KSA'], ['littlecaesars.uae.demo', 'Little Caesars']].map(([u, n], i) => ({
    username: u, full_name: n, avatar_url: av(6 + i), followers: [412000, 168000, 96000, 300000, 54000][i], category: 'Restaurant',
    reason: i < 3 ? `Shares ${5 - i} creators with you` : 'Same category and city' })) }
  if (p === '/ss/competitors' && method === 'POST') {
    spend(150)
    compSet = { id: 'cs1', status: 'building', built_at: null, next_refresh_at: null, steps: steps('profiles'), error: null }
    ;[['posts', 1500], ['creators', 3000], ['share', 4500]].forEach(([s, t]) => setTimeout(() => { compSet = { ...compSet, steps: steps(s as string) } }, t as number))
    setTimeout(() => { compSet = { ...compSet, status: 'ready', built_at: new Date().toISOString(), next_refresh_at: '2026-12-17T00:00:00+00:00', steps: steps(null) }; subs.competitors.status = 'on' }, 6000)
    return { set_id: 'cs1', status: 'building' }
  }
  if (p === '/ss/competitors' && method === 'DELETE') { compSet = null; return { deleted: true } }
  if (p === '/ss/competitors') return competitorsData()

  if (p === '/ss/planner/generate') {
    const months = ({ month: 1, quarter: 3, year: 12 } as Record<string, number>)[body.period] || 3
    spend(({ month: 40, quarter: 100, year: 300 } as Record<string, number>)[body.period] || 100)
    await wait(1500)
    plan = makePlan(months)
    planMeta = { ...planMeta, period: body.period, start: plan[0].date, end: plan[plan.length - 1].date, items_count: plan.length }
    return { plan_id: 'pl1', items_count: plan.length, from: planMeta.start, to: planMeta.end }
  }
  if (p === '/ss/planner/plans') return { items: [planMeta] }
  if (p === '/ss/planner/items') {
    const from = q.get('from'), to = q.get('to')
    const items = plan.filter((x) => (!from || x.date >= from) && (!to || x.date <= to))
    const counts = { reel: 0, carousel: 0, story: 0, post: 0 } as Record<string, number>
    items.forEach((x) => { counts[x.type]++ })
    return { items, counts }
  }
  const pi = p.match(/^\/ss\/planner\/items\/(\w+)(\/to-brief)?$/)
  if (pi) {
    const it = plan.find((x) => x.id === pi[1])
    if (!it) throw Object.assign(new Error('Planned post not found'), { status: 404 })
    if (pi[2]) { it.status = 'in_brief'; it.brief_id = 'b3'; return { item: it, brief_id: 'b3' } }
    Object.assign(it, body)
    return { item: it }
  }

  if (p === '/ss/match/search') { spend(10); await wait(900); return { search_id: 's1', items: matchItems } }
  if (p === '/ss/match/searches') return { items: [{ id: 's1', query: { goal: 'awareness' }, results_count: matchItems.length, created_at: '2026-12-09T09:00:00+00:00' }] }
  if (p.startsWith('/ss/match/searches/')) return { search_id: 's1', items: matchItems }
  if (p === '/ss/match/shortlist') return { list_id: 'l1', added: (body.profile_ids || []).length }
  if (p === '/ss/match/pricing-request') return { request_id: 'rq2', status: 'sent' }

  if (p === '/ss/briefs') return { items: briefs.map((b) => ({ id: b.id, title: b.answers?.campaign?.name || 'Untitled brief', status: b.status,
    created_at: b.created_at, submitted_at: b.submitted_at, creators_count: (b.creators || []).length, plan_items_count: (b.plan_items || []).length })) }
  if (p === '/ss/briefs/draft') {
    spend(20)
    await wait(1500)
    const ids: string[] = body.profile_ids || []
    const b = { id: `b${briefs.length + 1}`, status: 'draft', created_at: new Date().toISOString(), submitted_at: null,
      answers: {
        campaign: { name: 'Creator taste tests, January', background: 'Lift Friday family orders with creator reels that show the cheese pull first.',
          key_messages: 'Hot to your door in 30 minutes\nThe Friday family box\nArabic caption first' },
        audience: { notes: 'Families and young adults in Dubai and Abu Dhabi who follow food creators.' },
        deliverables: [{ platform: 'instagram', format: 'reel', quantity: 1 }, { platform: 'instagram', format: 'story', quantity: 3 }], platforms: ['instagram'],
        timeline: { key_dates: 'Posts go live 6 to 20 January' }, compensation: { budget_notes: '⃃10K to ⃃25K' },
        content: { dos: 'Film the cheese pull in daylight\nTag the brand in the first line', donts: 'No other pizza brands in frame' },
      },
      creators: ids.length ? matchItems.filter((c) => ids.includes(c.profile_id)) : matchItems.slice(0, 3),
      plan_items: plan.filter((x) => (body.plan_item_ids || []).includes(x.id)) }
    briefs.unshift(b)
    return briefOut(b)
  }
  const bm = p.match(/^\/ss\/briefs\/(\w+)(\/send)?$/)
  if (bm) {
    const b = briefs.find((x) => x.id === bm[1])
    if (!b) throw Object.assign(new Error('Brief not found'), { status: 404 })
    if (bm[2]) { b.status = 'sent'; b.submitted_at = new Date().toISOString() } else if (method === 'PATCH') b.answers = body.answers || b.answers
    return briefOut(b)
  }

  if (p === '/ss/upsell') return { id: 'u1', status: 'sent' }
  if (p === '/ss/upsell/pick') return { moment: 'mentions_repay', eyebrow: 'Free mentions', title: 'Pay them to post again?', line: '14 creators posted about you for free.', cta: 'Ask us to book them' }

  if (p === '/ss/billing' || p === '/ss/billing/summary') return summary()
  if (p === '/ss/billing/ledger') return MANAGED ? { items: [] } : ledger
  if (p === '/ss/billing/checkout') return { url: '#', session_id: null, mode: 'portal' }
  if (p === '/ss/billing/topup') return { url: '#', session_id: 'cs_test' }
  if (p === '/ss/billing/portal') return { url: '#' }
  if (p === '/ss/billing/cancel') { cancelAtEnd = true; return { cancel_at_period_end: true, ends_at: '2027-01-10T00:00:00+00:00' } }
  if (p === '/ss/billing/resume') { cancelAtEnd = false; return { ok: true, cancel_at_period_end: false } }
  if (p.startsWith('/ss/billing/session/')) return { status: 'complete', payment_status: 'paid', kind: 'topup', credits_added: 500, tier: null }

  throw Object.assign(new Error(`No fixture for ${method} ${path}`), { status: 404 })
}
