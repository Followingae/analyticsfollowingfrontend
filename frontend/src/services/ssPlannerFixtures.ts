/**
 * Dev fixtures for Content Planner v2 (ssPlanner.ts), behind fixturesOn() only. Deterministic.
 * ?scene=noplan starts with no plan, so the empty state and the wizard can be seen.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { foodPic, LOGO } from './ssFixtureMedia'
import type { Format, Health, ItemStatus, KeyDate, PlanItemV2, Setup, Slot } from './ssPlanner'
import { addDays, parse, weekStart, ymd } from './ssPlanner'

const TODAY = '2026-12-11'
const NOW_H = 9
const pic = (s: string, _w?: number, _h?: number) => foodPic(s) // eslint-disable-line @typescript-eslint/no-unused-vars
let seed = 11
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }

const MOMENTS: KeyDate[] = [
  { date: '2026-12-02', name: 'UAE National Day', kind: 'national', approx: false },
  { date: '2026-12-18', name: 'Dubai Shopping Festival starts', kind: 'retail', approx: false },
  { date: '2026-12-31', name: "New Year's Eve", kind: 'season', approx: false },
  { date: '2027-01-05', name: 'Back to school', kind: 'school', approx: false },
  { date: '2027-01-24', name: 'Dubai Shopping Festival ends', kind: 'retail', approx: false },
  { date: '2027-02-08', name: 'Ramadan starts', kind: 'religious', approx: true },
  { date: '2027-02-14', name: "Valentine's Day", kind: 'season', approx: false },
  { date: '2027-03-10', name: 'Eid al-Fitr', kind: 'religious', approx: true },
  { date: '2027-03-21', name: "Mother's Day", kind: 'season', approx: false },
  { date: '2027-05-16', name: 'Eid al-Adha', kind: 'religious', approx: true },
  { date: '2027-11-03', name: 'Flag Day', kind: 'national', approx: false },
  { date: '2027-11-26', name: 'White Friday', kind: 'retail', approx: false },
]
const keyDates = (a: string, b: string) => MOMENTS.filter((m) => m.date >= a && m.date <= b)

const TITLES: Record<Format, string[]> = {
  reel: ['Cheese pull in slow motion', 'Kickoff box, built in 20 seconds', 'Hot honey pepperoni, first bite', 'Behind the oven at Al Barsha', 'Two for Tuesday countdown', 'Stuffed crust, the stretch test'],
  carousel: ['Five ways to order for the match', 'Family feast, slice by slice', 'The new menu in six pictures', 'Your crust, ranked'],
  post: ['Two for Tuesday is back', 'Fresh dough, every morning', 'Order on the app, skip the call'],
  story: ['Poll: thin or stuffed?', 'Tonight only: free dip', 'Swipe for the match deal', 'Behind the counter'],
}
const KD_TITLE: Record<string, string> = {
  'Dubai Shopping Festival starts': 'DSF deal, one month only', "New Year's Eve": 'Countdown party box', 'Back to school': 'School night dinner, sorted',
  'Ramadan starts': 'Iftar sharing box', "Valentine's Day": 'Heart-shaped pizza for two', 'Eid al-Fitr': 'Eid family feast', 'Dubai Shopping Festival ends': 'Last week of the DSF deal',
}
const HOOK: Record<Format, string[]> = {
  reel: ['Watch the cheese hold for nine seconds', 'Twenty seconds from dough to box', 'The first bite nobody talks over', 'This oven runs at 300 degrees all night'],
  carousel: ['Five orders that win match night', 'Slice by slice, the whole family table', 'The new menu, ranked by our kitchen'],
  post: ['Two for Tuesday is back this week', 'Dough made at 6am, every morning', 'Skip the call, order in three taps'],
  story: ['Thin or stuffed, tell us', 'Free dip, tonight only', 'Swipe up for the match deal', 'Behind the counter right now'],
}
const NEED: Record<Format, string> = { reel: 'Dubai food creator who films fast, close-up Reels', carousel: 'UAE family lifestyle creator with a home table setting', post: 'Dubai food reviewer with an honest, short caption style', story: '' }
const WHY: Record<Format, string> = {
  reel: 'Reels on Tuesday and Thursday evenings get you 33% more reach than single posts.',
  carousel: 'Carousels keep people longer; your saves come from these.',
  post: 'A short caption under 60 characters lifts engagement 8% on your posts.',
  story: 'Stories keep the daily rhythm between feed posts.',
}
/** Where each format lands in a week (weekday 0 = Monday) and at what time. */
const SLOTS: Record<Format, [number, string][]> = {
  reel: [[1, '20:00'], [3, '21:00'], [5, '20:30'], [0, '19:30']],
  carousel: [[5, '13:00'], [2, '19:00']],
  post: [[0, '19:00'], [4, '12:30']],
  story: [[0, '12:00'], [2, '12:00'], [4, '18:00'], [6, '17:00']],
}
const score = (type: Format, wd: number, time: string) => {
  if (type === 'story') return null
  const h = Number(time.slice(0, 2))
  return Math.min(98, Math.round((h >= 20 && h <= 22 ? 78 : h >= 18 ? 64 : 48) + ([1, 3].includes(wd) ? 14 : 0) + (type === 'reel' ? 4 : 0)))
}
const predict = (type: Format) => type === 'reel' ? { metric: 'views' as const, value: 52000, low: 38000, high: 66000, basis: 'your last 30 Reels' }
  : type === 'story' ? null : { metric: 'engagement' as const, value: type === 'carousel' ? 5400 : 4700, low: 3600, high: 6900, basis: 'your last 40 feed posts' }

let pidN = 0
function draft(setup: Pick<Setup, 'start' | 'period' | 'cadence' | 'collab_slots'> & { key_dates?: { date: string; name: string }[] }, planId: string) {
  const months = setup.period === 'month' ? 1 : setup.period === 'quarter' ? 3 : 12
  const s = parse(setup.start); const e = new Date(s.getFullYear(), s.getMonth() + months, s.getDate() - 1)
  const end = ymd(e)
  const kd = new Map((setup.key_dates?.length ? setup.key_dates : keyDates(setup.start, end)).map((k) => [k.date, k.name]))
  const out: PlanItemV2[] = []
  let collabs = setup.collab_slots
  for (let w = weekStart(setup.start); w <= end; w = addDays(w, 7)) {
    for (const type of ['reel', 'carousel', 'post', 'story'] as Format[]) {
      const n = Math.min(SLOTS[type].length, setup.cadence[type] ?? 0)
      for (let k = 0; k < n; k++) {
        const [wd, time] = SLOTS[type][k]
        const date = addDays(w, wd)
        if (date < setup.start || date > end) continue
        const id = `pi-${++pidN}`
        const key = kd.get(date) || null
        const title = key && KD_TITLE[key] ? KD_TITLE[key] : TITLES[type][(pidN * 7 + k) % TITLES[type].length]
        const collab = type === 'reel' && collabs > 0 && pidN % 5 === 0
        if (collab) collabs--
        const caption = `${title}. Order on the app, ready in 20 minutes.`
        out.push({
          id, plan_id: planId, date, time, type, title, caption, caption_chars: caption.length,
          why: (key ? `${key} falls here. ` : '') + WHY[type] + (collab ? ' Made with a creator.' : ''),
          status: 'draft', brief_id: null, hashtags: ['pizzahutuae', 'dubaifood', type === 'reel' ? 'pizzanight' : 'uaeeats'],
          creator: null, collab_slot: collab, assets: [], predicted: predict(type), posted_shortcode: null, actual: null, comments_count: 0,
          updated_at: null, thumb: type === 'story' ? null : { url: pic(`pl${pidN}`, 480, type === 'reel' ? 854 : 600), shortcode: `ref${pidN}`, w: 480, h: type === 'reel' ? 854 : 600, er_pct: Math.round((1.6 + rnd() * 2.4) * 100) / 100 },
          duration_s: type === 'reel' ? 18 + Math.round(rnd() * 14) : null, slot_score: score(type, wd, time), week_start: w, key_date: key,
          hook: HOOK[type][(pidN + k) % HOOK[type].length], creator_need: collab || (type !== 'story' && pidN % 3 === 0) ? NEED[type] : null, locked: false, source: 'ai',
        })
      }
    }
  }
  out.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  return { items: out, end }
}

/* ── state ──────────────────────────────────────────────────────────────── */
const SCENE = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('scene')
const PLAN = { id: 'plan-q1', period: 'quarter' as const, start: '2026-12-01', end: '2027-02-28' }
let plan: typeof PLAN | null = null
let items: PlanItemV2[] = []
const comments: Record<string, { id: string; author: string; text: string; at: string }[]> = {}
const changes: { at: string; who: string; what: string }[] = []

function seedPlan() {
  const r = draft({ start: PLAN.start, period: 'quarter', cadence: { reel: 2, carousel: 1, post: 1, story: 3 }, collab_slots: 3 }, PLAN.id)
  items = r.items.map((it) => {
    if (it.date < TODAY || (it.date === TODAY && Number(it.time.slice(0, 2)) < NOW_H)) {
      const pv = it.predicted?.value ?? 0
      const ratio = 0.8 + rnd() * 0.55
      return { ...it, status: 'posted' as ItemStatus, posted_shortcode: `C${it.id}`, actual: it.type === 'reel' ? { views: Math.round(pv * ratio) } : { engagement: Math.round(pv * ratio) } }
    }
    if (it.date <= addDays(TODAY, 3)) return { ...it, status: (it.type === 'reel' ? 'produced' : 'approved') as ItemStatus }
    if (it.date <= addDays(TODAY, 10) && it.type !== 'story') return { ...it, status: (it.collab_slot ? 'in_brief' : 'approved') as ItemStatus }
    return it
  })
  const ex = items.find((i) => i.date === '2026-12-15' && i.type === 'reel')
  if (ex) {
    ex.creator = { profile_id: 'cr-1', username: 'dxb.slice.diaries', avatar: 'https://i.pravatar.cc/240?img=12', followers: 86000 }
    ex.comments_count = 2
    comments[ex.id] = [
      { id: 'c1', author: 'Layla (Marketing)', text: 'Can we show the crust stretch in the first second?', at: '2026-12-09T10:12:00+04:00' },
      { id: 'c2', author: 'Omar (Brand)', text: 'Yes, and keep the caption under 60 characters.', at: '2026-12-09T11:40:00+04:00' },
    ]
  }
  plan = PLAN
  changes.push({ at: '2026-12-01T09:00:00+04:00', who: 'Following', what: `Plan drafted: ${items.length} posts, 2026-12-01 to 2027-02-28` },
    { at: '2026-12-09T11:41:00+04:00', who: 'Omar', what: 'Approved 6 posts for next week' })
}
if (SCENE !== 'noplan' && SCENE !== 'firstrun') seedPlan()

function health(): Health {
  const feed = items.filter((i) => i.type !== 'story')
  const n = feed.length || 1
  const mix = Object.fromEntries((['reel', 'carousel', 'post'] as const).map((t) => [t, Math.round((feed.filter((i) => i.type === t).length / n) * 1000) / 1000]))
  const weeks = plan ? Math.max(1, (parse(plan.end).getTime() - parse(plan.start).getTime()) / 6048e5) : 1
  const ds = [...new Set(feed.map((i) => i.date))].sort()
  const gaps: Health['gaps'] = []
  for (let k = 1; k < ds.length; k++) {
    const d = Math.round((parse(ds[k]).getTime() - parse(ds[k - 1]).getTime()) / 864e5) - 1
    if (d >= 4) gaps.push({ from: addDays(ds[k - 1], 1), to: addDays(ds[k], -1), days: d })
  }
  return { plan_id: plan?.id || '', score: 84, format_mix: { plan: mix, works: { reel: 0.58, carousel: 0.22, post: 0.2 } },
    cadence: { plan_per_week: Math.round((feed.length / weeks) * 10) / 10, target: 4 }, gaps, items: items.length }
}

function itemsResp(q: URLSearchParams) {
  const f = q.get('from'), t = q.get('to')
  const rows = items.filter((i) => (!f || i.date >= f) && (!t || i.date <= t))
  const counts: any = { reel: 0, carousel: 0, post: 0, story: 0 }
  const by: any = { draft: 0, approved: 0, in_brief: 0, produced: 0, posted: 0 }
  const board: any = { draft: [], approved: [], in_brief: [], produced: [], posted: [] }
  for (const r of rows) { counts[r.type]++; by[r.status]++; board[r.status].push(r) }
  return { items: rows, counts, by_status: by, board, swap: { cost: 10, free: false, free_until: null } }
}

function slots(a: string, b: string): { items: Slot[]; basis: string } {
  const taken = new Set(items.map((i) => i.date + i.time))
  const out: Slot[] = []
  for (let d = a; d <= b; d = addDays(d, 1)) {
    if (d < TODAY) continue
    const wd = (parse(d).getDay() + 6) % 7
    const feedThatDay = items.some((i) => i.date === d && i.type !== 'story')
    if (feedThatDay) continue
    const time = [1, 3].includes(wd) ? '21:00' : wd >= 4 ? '20:30' : '19:30'
    if (taken.has(d + time)) continue
    const sc = score('reel', wd, time)!
    const kd = MOMENTS.find((m) => m.date === d)?.name || null
    out.push({ date: d, time, format: sc > 80 ? 'reel' : 'carousel', slot_score: sc, key_date: kd,
      reason: kd || `${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][wd]} ${time} scores ${sc} of 100 on your own posts` })
  }
  return { items: out, basis: 'your posts' }
}

/* ── the generation job: one step per GET, four drafts per GET while drafting ── */
let job: { setup: Setup; at: number; drafted: PlanItemV2[]; all: PlanItemV2[]; end: string } | null = null
const JOB_STEPS: [string, string][] = [['reading_posts', 'Reading your last posts'], ['finding_lifts', 'Finding what lifts your reach'],
  ['placing_dates', 'Placing key dates'], ['drafting', 'Drafting your posts'], ['checking_mix', 'Checking format mix']]

function jobState() {
  const j = job!
  const per = 4, dr = Math.ceil(j.all.length / per)
  const stepIdx = j.at < 3 ? j.at : j.at < 3 + dr ? 3 : j.at === 3 + dr ? 4 : 5
  j.drafted = stepIdx < 3 ? [] : j.all.slice(0, stepIdx === 3 ? (j.at - 2) * per : j.all.length)
  const done = stepIdx >= JOB_STEPS.length
  if (done && plan?.id !== 'plan-new') {
    plan = { id: 'plan-new', period: j.setup.period as any, start: j.setup.start, end: j.end }
    items = j.all
    changes.unshift({ at: new Date().toISOString(), who: 'Following', what: `Plan drafted: ${items.length} posts` })
  }
  const detail: Record<string, string> = {
    reading_posts: 'Read 128 posts', finding_lifts: 'A creator tagged +41%; Reels over single posts +33%; Posting 20:00 to 22:00 +25%',
    placing_dates: `${j.all.length} slots, ${j.all.filter((i) => i.key_date).length} on key dates`,
    drafting: `Drafted ${j.drafted.length} of ${j.all.length} posts`, checking_mix: 'Plan health 84 of 100',
  }
  return {
    id: 'job-plan', kind: 'planner', status: done ? 'done' : 'running', progress: Math.round((Math.min(stepIdx, 5) / 5) * 100),
    steps: JOB_STEPS.map(([key, label], i) => ({ key, label, state: i < stepIdx ? 'done' : i === stepIdx ? 'active' : 'todo', detail: i <= stepIdx ? detail[key] : null })),
    partial: j.drafted.map((it) => ({ pid: `plan_item-${it.id}`, kind: 'plan_item', ...it })),
    result: done ? { plan_id: 'plan-new', items_count: j.all.length, from: j.setup.start, to: j.end, health: health() } : null,
    error: null, credits_charged: done ? ({ month: 40, quarter: 100, year: 300 } as any)[j.setup.period] : 0,
  }
}

export function plannerFixture(p: string, q: URLSearchParams, method: string, body: any): any {
  if (p === '/ss/planner/plans') return { items: plan ? [plan] : [] }
  if (p === '/ss/planner/setup-defaults') {
    const period = (q.get('period') || 'month') as Setup['period']
    const start = q.get('start') || '2027-01-01'
    const months = period === 'month' ? 1 : period === 'quarter' ? 3 : 12
    const s = parse(start); const end = ymd(new Date(s.getFullYear(), s.getMonth() + months, s.getDate() - 1))
    return { period, start, end, cost: ({ month: 40, quarter: 100, year: 300 } as any)[period], costs: { month: 40, quarter: 100, year: 300 },
      key_dates: keyDates(start, end), cadence_best: { reel: 3, carousel: 1, post: 1, story: 3 }, best_line: 'Your best: 3 Reels a week',
      goals: ['awareness', 'launches', 'footfall', 'sales', 'community'], tones: ['Playful', 'Premium', 'Informative', 'Warm', 'Bold', 'Family', 'Minimal'],
      connected: SCENE !== 'noig',
      what_worked: { themes: ['Stuffed crust', 'Match night', 'Family feast', 'Two for Tuesday'],
        formats: [{ type: 'reel', n: 34, avg_er: 4.1 }, { type: 'carousel', n: 12, avg_er: 3.2 }, { type: 'post', n: 21, avg_er: 2.4 }],
        lifts: [{ label: 'Food close-up in the first second', lift_pct: 33 }, { label: 'Posted 20:00 to 22:00', lift_pct: 21 }],
        top_posts: [1, 2, 3, 4, 5, 6].map((n) => ({ shortcode: `top${n}`, type: (n % 3 === 0 ? 'carousel' : 'reel') as Format, theme: ['Stuffed crust', 'Match night', 'Family feast'][n % 3],
          caption: ['The stretch test, again', 'Match night, sorted in one box', 'Sunday table for six', 'Hot honey, first bite', 'Two for Tuesday is here', 'Inside the oven'][n - 1], er_pct: Math.round((6.2 - n * 0.6) * 10) / 10, thumb: pic(`top${n}`) })) } }
  }
  if (p === '/ss/planner/detect' && method === 'POST') {
    if ((SCENE === 'noig' || new URLSearchParams(window.location.search).get('state') === 'selling_website') && !body?.website) return { source: null, needs_website: true, findings: [], audience: [], gaps: ['offers', 'launches', 'audience'] }
    return { source: body?.website ? 'website' : 'instagram', handle: 'pizzahutuae', website: body?.website || null,
      summary: 'A pizza delivery and dine-in chain across the UAE, ordered mostly on its own app.',
      findings: [
        { id: 'f0', kind: 'product', name: 'Stuffed crust', detail: 'Your most shown pizza, in 9 of your last 40 posts', evidence: '"the stretch test, again"' },
        { id: 'f1', kind: 'launch', name: 'Hot honey pepperoni', detail: 'New on the menu since November', evidence: '"new: hot honey pepperoni"' },
        { id: 'f2', kind: 'offer', name: 'Two for Tuesday', detail: 'Two medium pizzas for the price of one, Tuesdays', evidence: '"Two for Tuesday is back"' },
        { id: 'f3', kind: 'category', name: 'Family feast boxes', detail: 'Sharing boxes for four to six', evidence: '"Sunday table for six"' },
        { id: 'f4', kind: 'category', name: 'Match night deals', detail: 'Bundles timed to football nights', evidence: '"Match night, sorted in one box"' },
      ],
      audience: ['Young families in Dubai and Sharjah', 'Football fans ordering for a group', 'Office lunch orders'], gaps: ['launches'] }
  }
  if (p === '/ss/planner/jobs' && method === 'POST') {
    const r = draft(body, 'plan-new')
    job = { setup: body, at: -1, drafted: [], all: r.items, end: r.end }
    return { job_id: 'job-plan', cost: ({ month: 40, quarter: 100, year: 300 } as any)[body.period] }
  }
  if (p === '/ss/jobs/job-plan') { if (!job) return undefined; job.at++; return jobState() }
  if (p === '/ss/planner/items' && method === 'GET') return itemsResp(q)
  if (p === '/ss/planner/health') { if (!plan) throw Object.assign(new Error('No plan yet'), { status: 404 }); return health() }
  if (p === '/ss/planner/slots') return slots(q.get('from') || TODAY, q.get('to') || addDays(TODAY, 27))
  if (p === '/ss/planner/key-dates' && q.get('countries')) {
    const cs = (q.get('countries') || 'AE').split(',')
    const extra: (KeyDate & { countries: string[] })[] = [
      ...(cs.includes('SA') ? [{ date: '2027-02-22', name: 'Saudi Founding Day', kind: 'national', approx: false, countries: ['Saudi Arabia'] }] : []),
      ...(cs.includes('QA') ? [{ date: '2026-12-18', name: 'Qatar National Day', kind: 'national', approx: false, countries: ['Qatar'] }] : []),
      ...(cs.includes('KW') ? [{ date: '2027-02-25', name: 'Kuwait National Day', kind: 'national', approx: false, countries: ['Kuwait'] }] : []),
    ]
    const a = q.get('from') || TODAY, b = q.get('to') || addDays(TODAY, 365)
    return { items: [...keyDates(a, b).filter((m) => cs.includes('AE') || !/UAE|Dubai|Flag/.test(m.name)).map((m) => ({ ...m, countries: ['UAE'] })), ...extra.filter((m) => m.date >= a && m.date <= b)].sort((x, y) => x.date.localeCompare(y.date)) }
  }
  if (p === '/ss/planner/key-dates') return { items: keyDates(q.get('from') || TODAY, q.get('to') || addDays(TODAY, 365)), note: 'Islamic dates follow the moon; those marked approx can move by a day or two.' }
  if (p === '/ss/planner/regenerate-week' && method === 'POST') {
    const wk = items.filter((i) => i.week_start === body.week_start && i.status === 'draft')
    for (const it of wk) regen(it)
    changes.unshift({ at: new Date().toISOString(), who: 'You', what: `Regenerated ${wk.length} drafts in the week of ${body.week_start}` })
    return { items: wk }
  }
  const rp = p.match(/^\/ss\/planner\/([^/]+)\/report$/)
  if (rp) {
    const posted = items.filter((r) => r.posted_shortcode)
    let hit = 0
    const out = posted.map((r) => {
      const pr = r.predicted; const ac = r.actual || {}
      const actual = (pr?.metric === 'views' ? ac.views : ac.engagement) ?? null
      const within = pr && actual != null && pr.low <= actual && actual <= pr.high
      const above = pr && actual != null && actual > pr.high
      if (within || above) hit++
      return { id: r.id, date: r.date, type: r.type, title: r.title, shortcode: r.posted_shortcode, predicted: pr, actual: r.actual, actual_value: actual,
        vs_predicted_pct: pr && actual != null ? Math.round(((actual - pr.value) / pr.value) * 100) : null,
        result: above ? 'above' : within ? 'within' : pr && actual != null ? 'below' : null }
    })
    return { plan_id: rp[1], posted: posted.length, planned: items.length, on_or_above_forecast: hit, items: out,
      totals: { predicted: out.reduce((a, o) => a + (o.predicted?.value || 0), 0) || null, actual: out.reduce((a, o) => a + (o.actual_value || 0), 0) || null } }
  }
  const ch = p.match(/^\/ss\/planner\/([^/]+)\/changes$/)
  if (ch) return { items: changes }
  const m = p.match(/^\/ss\/planner\/items\/([^/]+)(\/comments|\/regenerate)?$/)
  if (m) {
    const it = items.find((i) => i.id === m[1])
    if (!it) throw Object.assign(new Error('Not found'), { status: 404 })
    if (m[2] === '/comments') {
      if (method === 'POST') { (comments[it.id] ||= []).push({ id: `c${Date.now()}`, author: 'You', text: body.text, at: new Date().toISOString() }); it.comments_count = comments[it.id].length }
      return { items: comments[it.id] || [] }
    }
    if (m[2] === '/regenerate') { regen(it); changes.unshift({ at: new Date().toISOString(), who: 'You', what: `Regenerated "${it.title}"` }); return { items: [it] } }
    if (method === 'PATCH') {
      Object.assign(it, body)
      if (body.date) it.week_start = weekStart(body.date)
      if (body.caption !== undefined) it.caption_chars = String(body.caption).length
      changes.unshift({ at: new Date().toISOString(), who: 'You', what: `Edited "${it.title}"${body.status ? ` (${body.status})` : ''}` })
      return { item: it }
    }
    return it
  }
  return undefined
}

let regenN = 0
function regen(it: PlanItemV2) {
  const list = TITLES[it.type]
  it.title = list[(list.indexOf(it.title) + 1 + regenN++) % list.length]
  it.caption = `${it.title}. Order on the app, ready in 20 minutes.`
  it.caption_chars = it.caption.length
}
