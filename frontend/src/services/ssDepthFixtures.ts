/**
 * Dev fixtures for contract v2 (ssDepth.ts), behind fixturesOn() only. Deterministic (seeded),
 * Pizza Hut demo brand, every handle and number made up. Answers the v2 paths; anything else
 * returns undefined so the v1 fixtures answer it.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { foodPic, LOGO } from './ssFixtureMedia'
import type { Post, PostType, Range } from './ssDepth'
import { plannerFixture } from './ssPlannerFixtures'
import { selectionFixture } from './ssSelectionFixtures'
import { competitorFixture } from './ssCompetitorFixtures'
import { matchFixture } from './ssMatchFixtures'
import { mentionFixture } from './ssMentionFixtures'
import { briefFixture } from './ssBriefFixtures'

let seed = 7
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]
const pic = (s: string, _w?: number, _h?: number) => foodPic(s) // eslint-disable-line @typescript-eslint/no-unused-vars
const av = (i: number) => `https://i.pravatar.cc/240?img=${i}`
const ymd = (d: Date) => d.toISOString().slice(0, 10)
const DAY = 86_400_000
const NOW = new Date('2026-12-11T09:00:00Z').getTime()

const THEMES = ['Product close-up', 'Offers', 'Behind the scenes', 'Creator collab', 'Family moments', 'Football nights']
const TAGS = ['#pizzahutuae', '#dubaifood', '#pizzanight', '#uaeeats', '#footballnight', '#familytime', '#newmenu', '#dxb']
const CAPS = ['Cheese pull of the week', 'Two for Tuesday is back', 'Kickoff box for tonight', 'Made fresh in Al Barsha',
  'Your order, your way', 'Stuffed crust, round two', 'Friday family feast', 'New: hot honey pepperoni']

/** One year of posts, newest first. Reels on Tue/Thu evenings do best; collabs lift ~41%. */
const POSTS: Post[] = (() => {
  const out: Post[] = []
  let t = NOW - 2 * DAY
  for (let n = 0; n < 128; n++) {
    t -= (1.4 + rnd() * 3.4) * DAY
    const d = new Date(t)
    const hour = pick([12, 13, 18, 19, 20, 21, 21, 22])
    d.setUTCHours(hour - 4, Math.floor(rnd() * 60))
    const type: PostType = rnd() < 0.5 ? 'reel' : rnd() < 0.55 ? 'carousel' : 'post'
    const collab = rnd() < 0.22
    const ar = rnd() < 0.3
    const wd = (d.getUTCDay() + 6) % 7
    let er = 1.1 + rnd() * 1.4
    if (type === 'reel') er *= 1.33
    if (collab) er *= 1.41
    if (ar) er *= 1.12
    if ((wd === 1 || wd === 3) && hour >= 20) er *= 1.25
    const outlier = rnd() < 0.05
    if (outlier) er *= 2.1
    const likes = Math.round(214000 * er / 100 * (0.9 + rnd() * 0.2))
    const comments = Math.round(likes * (0.02 + rnd() * 0.04))
    const pos = Math.round(55 + rnd() * 30); const neg = Math.round(rnd() * 12); const neu = 100 - pos - neg
    out.push({
      shortcode: `C${(1000 + n).toString(36).toUpperCase()}x${n}`, url: '#', thumb: pic(`ph${n}`, 480, 600), thumb_w: 480, thumb_h: 600,
      type, posted_at: d.toISOString(), likes, comments, views: type === 'reel' ? Math.round(likes * (7 + rnd() * 6)) : null,
      er_pct: +er.toFixed(2), sentiment: { pos, neu, neg, score: pos - neg }, theme: collab ? 'Creator collab' : pick(THEMES),
      language: ar ? (rnd() < 0.5 ? 'ar' : 'mixed') : 'en', collab, collab_with: collab ? [pick(['dxb.slice.diaries', 'cheeseful.layla', 'omar.on.the.go'])] : [],
      hashtags: [pick(TAGS), pick(TAGS)], caption: `${pick(CAPS)}. Order on the app.`, is_outlier: outlier,
    })
  }
  return out
})()

const DAYS: Record<Range, number> = { '7d': 7, '30d': 30, '90d': 90, '12m': 365 }
function win(range: Range) {
  const n = DAYS[range] || 30
  const to = NOW; const from = to - n * DAY
  return { window: { from: ymd(new Date(from)), to: ymd(new Date(to)), prev_from: ymd(new Date(from - n * DAY)), prev_to: ymd(new Date(from)) },
           from, to, prevFrom: from - n * DAY, n }
}
const inWin = (a: number, b: number) => POSTS.filter((p) => { const t = +new Date(p.posted_at); return t >= a && t < b })
const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null)
const coverage = { from: ymd(new Date(+new Date(POSTS[POSTS.length - 1].posted_at))), to: ymd(new Date(NOW)), posts: POSTS.length }

function spark(range: Range, f: (ps: Post[]) => number | null) {
  const w = win(range); const buckets = 10; const size = (w.to - w.from) / buckets
  return Array.from({ length: buckets }, (_, i) => {
    const ps = inWin(w.from + i * size - (range === '7d' ? 6 * DAY : 0), w.from + (i + 1) * size)
    return { d: ymd(new Date(w.from + (i + 1) * size)), v: +(f(ps) ?? 0).toFixed(2) }
  })
}
function kpi(key: string, label: string, unit: string, range: Range, f: (ps: Post[], weeks: number) => number | null, pct: number | null) {
  const w = win(range)
  const cur = f(inWin(w.from, w.to), w.n / 7); const prev = f(inWin(w.prevFrom, w.from), w.n / 7)
  return { key, label, unit, value: cur == null ? null : +cur.toFixed(2), prev: prev == null ? null : +prev.toFixed(2),
           delta_pct: cur != null && prev ? +(((cur - prev) / prev) * 100).toFixed(1) : null,
           spark: spark(range, (ps) => f(ps, 1)), percentile: pct, peer_n: 38,
           reason: cur == null ? 'no_reels_in_period' : null }
}

const OAUTH = [['reach', 'Reach'], ['impressions', 'Impressions'], ['saves', 'Saves'], ['shares', 'Shares'], ['profile_visits', 'Profile visits']]
  .map(([key, label]) => ({ key, label, oauth_only: true }))
const OAUTH_AUD = [['audience_age', 'Audience age'], ['audience_gender', 'Audience gender'], ['audience_city', 'Top cities']]
  .map(([key, label]) => ({ key, label, oauth_only: true }))

function overview(range: Range) {
  const w = win(range)
  const followers = (t: number) => Math.round(214000 - ((NOW - t) / DAY) * 14)
  return {
    window: w.window, coverage,
    kpis: [
      { ...kpi('followers', 'Followers', 'count', range, () => followers(w.to), 62), value: followers(w.to), prev: followers(w.from),
        delta_pct: +(((followers(w.to) - followers(w.from)) / followers(w.from)) * 100).toFixed(1),
        spark: Array.from({ length: 10 }, (_, i) => ({ d: ymd(new Date(w.from + i * (w.to - w.from) / 9)), v: followers(w.from + i * (w.to - w.from) / 9) })),
        net_growth: followers(w.to) - followers(w.from) },
      kpi('er', 'Engagement rate', 'pct', range, (ps) => avg(ps.map((p) => p.er_pct)), 71),
      kpi('avg_reel_views', 'Views per Reel', 'count', range, (ps) => avg(ps.filter((p) => p.views != null).map((p) => p.views!)), 58),
      kpi('posts_per_week', 'Posts a week', 'per_week', range, (ps, wk) => ps.length / Math.max(1, wk), 44),
      kpi('avg_comments', 'Comments per post', 'count', range, (ps) => avg(ps.map((p) => p.comments)), 66),
      kpi('sentiment', 'Sentiment', 'score', range, (ps) => avg(ps.map((p) => p.sentiment!.score)), 74),
    ],
    oauth: OAUTH,
    follower_history: { tracking_since: '2026-01-09',
      points: [NOW - 336 * DAY, ...Array.from({ length: 9 }, (_, i) => NOW - (8 - i) * 7 * DAY)].map((t, i) => ({ d: ymd(new Date(t)), v: Math.round(followers(t) + (i % 3 === 1 ? -420 : i % 3 === 2 ? 260 : 0)) })) },
    drivers: [
      ['creator_collab', 'A creator tagged in the post', 41], ['format', 'Reels over single posts', 33], ['posting_hour', 'Posting 20:00 to 22:00', 25],
      ['first_second_product', 'Product in the first second', 19], ['arabic_caption', 'Arabic or mixed caption', 12],
      ['caption_length', 'Captions under 60 characters', 8], ['hashtag_count', 'Three hashtags or fewer', -4],
    ].map(([key, label, lift], i) => ({ key, label, lift_pct: lift, n_with: 12 + i * 3, n_without: 60 - i * 4,
      shortcodes: POSTS.filter((p) => (key === 'creator_collab' ? p.collab : key === 'format' ? p.type === 'reel' : true)).slice(i, i + 6).map((p) => p.shortcode) })),
    sync: { state: 'ready', last_report_at: '2026-12-09T08:00:00Z', next_refresh_at: '2027-01-09T08:00:00Z', job_id: null },
  }
}

function posts(q: URLSearchParams) {
  const range = (q.get('range') || '30d') as Range
  const w = win(range)
  let items = inWin(w.from, w.to)
  if (q.get('type')) items = items.filter((p) => p.type === q.get('type'))
  if (q.get('theme')) items = items.filter((p) => p.theme === q.get('theme'))
  if (q.get('language')) items = items.filter((p) => p.language === q.get('language'))
  if (q.get('collab')) items = items.filter((p) => String(p.collab) === q.get('collab'))
  const sort = q.get('sort') || 'posted_at'; const dir = q.get('dir') === 'asc' ? 1 : -1
  const all = [...items].sort((a: any, b: any) => (a[sort] > b[sort] ? 1 : -1) * dir)
  const byEr = [...items].sort((a, b) => b.er_pct - a.er_pct)
  const fm = (t: PostType) => { const ps = items.filter((p) => p.type === t); return { type: t, n: ps.length, avg_er: +(avg(ps.map((p) => p.er_pct)) ?? 0).toFixed(2),
    avg_views: t === 'reel' ? Math.round(avg(ps.map((p) => p.views || 0)) ?? 0) : null } }
  return {
    window: w.window, coverage, items: all, total: all.length,
    facets: { types: ['reel', 'carousel', 'post'], themes: THEMES, languages: ['en', 'ar', 'mixed'] },
    scatter: items.map((p) => { const d = new Date(p.posted_at); return { shortcode: p.shortcode, hour: (d.getUTCHours() + 4) % 24 + d.getUTCMinutes() / 60,
      weekday: (d.getUTCDay() + 6) % 7, er_pct: p.er_pct, views: p.views ?? p.likes * 4, outlier: !!p.is_outlier, label: p.is_outlier ? p.caption.split('.')[0] : null } }),
    formats: (['reel', 'carousel', 'post'] as PostType[]).map(fm),
    themes: THEMES.map((t) => { const ps = items.filter((p) => p.theme === t); return { theme: t, n: ps.length, avg_er: +(avg(ps.map((p) => p.er_pct)) ?? 0).toFixed(2) } })
      .filter((t) => t.n).sort((a, b) => b.avg_er - a.avg_er),
    top10: byEr.slice(0, 10), bottom10: byEr.slice(-10).reverse(),
  }
}

function postDetail(sc: string) {
  const i = POSTS.findIndex((p) => p.shortcode === sc)
  const p = POSTS[i] || POSTS[0]
  const rankAll = [...POSTS].sort((a, b) => b.er_pct - a.er_pct)
  const mean = avg(POSTS.map((x) => x.er_pct))!
  const words = ['Need this tonight', 'The crust though', 'Best in Dubai', 'Delivery took ages', 'Two for Tuesday again please', 'Halal?', 'Ordering now', 'Too salty for me']
  return {
    post: p, rank: { of: POSTS.length, position: rankAll.indexOf(p) + 1 },
    vs_avg: { er_pct: +(((p.er_pct - mean) / mean) * 100).toFixed(0), views: p.views ? 18 : null, likes: +(((p.er_pct - mean) / mean) * 100 * 0.9).toFixed(0) },
    comments: words.map((text, n) => ({ username: `user_${n + 11}`, text, sentiment: /ages|salty/.test(text) ? 'neg' : /\?/.test(text) ? 'neu' : 'pos', language: 'en' })),
    comment_split: { pos: p.sentiment!.pos, neu: p.sentiment!.neu, neg: p.sentiment!.neg },
    why: p.er_pct > mean ? `${p.type === 'reel' ? 'A Reel' : 'This post'}${p.collab ? ' with a creator' : ''} at your strongest hour, ${Math.round(((p.er_pct - mean) / mean) * 100)}% above your average.`
      : 'Posted outside your best hours, with no creator and a long caption.',
    similar: POSTS.filter((x) => x.type === p.type && x.shortcode !== p.shortcode).slice(0, 6),
    prev: POSTS[i - 1]?.shortcode ?? null, next: POSTS[i + 1]?.shortcode ?? null,
  }
}

function timing(range: Range) {
  const w = win(range === '12m' ? '12m' : '90d')
  const ps = inWin(w.from, w.to)
  const sum = Array.from({ length: 7 }, () => Array(24).fill(0)); const counts = Array.from({ length: 7 }, () => Array(24).fill(0))
  for (const p of ps) { const d = new Date(p.posted_at); const wd = (d.getUTCDay() + 6) % 7; const h = (d.getUTCHours() + 4) % 24; sum[wd][h] += p.er_pct; counts[wd][h]++ }
  const heat = sum.map((r, i) => r.map((s, h) => (counts[i][h] ? +(s / counts[i][h]).toFixed(2) : null)))
  const slots: any[] = []
  heat.forEach((r, wd) => r.forEach((v, h) => { if (v != null && counts[wd][h] >= 1) slots.push({ weekday: wd, hour: h, avg_er: v, n: counts[wd][h] }) }))
  slots.sort((a, b) => (b.n >= 2 ? 1 : 0) - (a.n >= 2 ? 1 : 0) || b.avg_er - a.avg_er)
  const weeks = Math.ceil(w.n / 7)
  const cadence = Array.from({ length: weeks }, (_, i) => { const a = w.from + i * 7 * DAY; const wp = inWin(a, a + 7 * DAY)
    return { week: ymd(new Date(a)), posts: wp.length, avg_er: wp.length ? +(avg(wp.map((p) => p.er_pct)) ?? 0).toFixed(2) : null } })
  const sorted = [...ps].sort((a, b) => +new Date(a.posted_at) - +new Date(b.posted_at))
  const gaps = sorted.slice(1).map((p, i) => ({ from: sorted[i].posted_at.slice(0, 10), to: p.posted_at.slice(0, 10),
    days: Math.round((+new Date(p.posted_at) - +new Date(sorted[i].posted_at)) / DAY) })).filter((g) => g.days >= 5).sort((a, b) => b.days - a.days).slice(0, 4)
  return { window: win(range).window, coverage, heatmap: heat, counts, best_slots: slots.slice(0, 3), cadence, gap_days: gaps }
}

function audience(range: Range) {
  const w = win(range)
  const weeks = Math.max(4, Math.ceil(w.n / 7))
  return {
    window: w.window, coverage,
    comment_languages: [{ lang: 'English', share: 58 }, { lang: 'Arabic', share: 31 }, { lang: 'Mixed', share: 9 }, { lang: 'Other', share: 2 }],
    sentiment_over_time: Array.from({ length: Math.min(weeks, 26) }, (_, i) => { const pos = 58 + Math.round(rnd() * 18); const neg = 4 + Math.round(rnd() * 8)
      return { week: ymd(new Date(w.to - (Math.min(weeks, 26) - i) * 7 * DAY)), pos, neg, neu: 100 - pos - neg } }),
    top_commenters: ['foodie.fatima', 'dxb.dad.eats', 'mo_eats_uae', 'sara.snacks', 'the.kebab.king', 'layla.bites'].map((u, i) => ({ username: u, comments: 24 - i * 3 })),
    tagged_creators: [['dxb.slice.diaries', 86000, true], ['cheeseful.layla', 42000, true], ['omar.on.the.go', 64000, false], ['friday.feast.fam', 15000, true]]
      .map(([u, f, db], i) => ({ username: u as string, avatar: av(12 + i), followers: f as number, posts: 6 - i, in_our_db: db as boolean })),
    hashtags: TAGS.map((t, i) => ({ tag: t, posts: 40 - i * 4, avg_er: +(2.6 - i * 0.18).toFixed(2), avg_views: 24000 - i * 2100 })),
    oauth: OAUTH_AUD,
  }
}

function benchmarks(range: Range) {
  const names = [['dominos_uae', "Domino's UAE"], ['papajohnsuae', "Papa John's UAE"], ['shakeshackme', 'Shake Shack ME'], ['shakeshackme', 'Shake Shack ME'],
    ['fiveguysuae', 'Five Guys UAE'], ['kfcuae', 'KFC UAE'], ['mcdonaldsuae', "McDonald's UAE"], ['hardeesarabia', "Hardee's Arabia"], ['burgerkingarabia', 'Burger King Arabia']]
  const peers = names.map(([u, n], i) => ({ username: u, full_name: n, logo: LOGO[u] ?? null, followers: 520000 - i * 46000, er_pct: +(2.4 - i * 0.14).toFixed(2),
    growth_pct: +(3.1 - i * 0.4).toFixed(1), posts_per_week: +(4.2 - i * 0.2).toFixed(1) }))
  peers.splice(3, 0, { username: 'pizzahutuae', full_name: 'Pizza Hut UAE', logo: LOGO.pizzahutuae, followers: 214000, er_pct: 2.18, growth_pct: 2.4, posts_per_week: 2.6, is_you: true } as any)
  return {
    window: win(range).window, coverage,
    gauges: [{ key: 'er', label: 'Engagement rate', value: 2.18, percentile: 71, peer_median: 1.74 }, { key: 'growth', label: 'Follower growth', value: 2.4, percentile: 62, peer_median: 1.9 },
             { key: 'views', label: 'Views per Reel', value: 26400, percentile: 58, peer_median: 22100 }, { key: 'cadence', label: 'Posts a week', value: 2.6, percentile: 44, peer_median: 3.1 }],
    peers, rank_line: 'You rank 4th of 10 on engagement, and post less often than 6 of them.',
    peer_basis: { category: 'Quick service restaurants', country: 'UAE', size_band: '100K to 600K', n: 38 },
  }
}

export function depthFixture(p: string, q: URLSearchParams, method: string, _body: any): any {
  const pl = plannerFixture(p, q, method, _body)
  if (pl !== undefined) return pl
  const se = selectionFixture(p, method, _body)
  if (se !== undefined) return se
  const co = competitorFixture(p, q, method, _body)
  if (co !== undefined) return co
  const ma = matchFixture(p, q, method, _body)
  if (ma !== undefined) return ma
  const me = mentionFixture(p, q, method, _body)
  if (me !== undefined) return me
  const br = briefFixture(p, method, _body)
  if (br !== undefined) return br
  const range = (q.get('range') || '30d') as Range
  if (p === '/ss/account/overview') return overview(range)
  if (p === '/ss/account/posts') return posts(q)
  const m = p.match(/^\/ss\/account\/posts\/(.+)$/)
  if (m && method === 'GET') return postDetail(decodeURIComponent(m[1]))
  if (p === '/ss/account/timing') return timing(range)
  if (p === '/ss/account/audience') return audience(range)
  if (p === '/ss/account/benchmarks') return benchmarks(range)
  if (p === '/ss/account/refresh') return { job_id: 'job-refresh' }
  if (p.startsWith('/ss/jobs/')) return job(p.split('/')[3])
  return undefined
}

/* Jobs: each GET advances one step; partial grows as it goes. */
const jobs: Record<string, number> = {}
const STEPS: Record<string, [string, string][]> = {
  'job-refresh': [['reading_profile', 'Reading your profile'], ['reading_posts', 'Reading your last 90 posts'], ['reading_comments', 'Reading the comments'],
                  ['finding_drivers', 'Finding what lifts your reach'], ['benchmarking', 'Comparing with 38 similar brands']],
}
function job(id: string) {
  const steps = STEPS[id] || STEPS['job-refresh']
  const at = (jobs[id] = (jobs[id] ?? -1) + 1)
  const done = at >= steps.length
  return {
    id, kind: 'account_refresh', status: done ? 'done' : 'running', progress: Math.min(100, Math.round((at / steps.length) * 100)),
    steps: steps.map(([key, label], i) => ({ key, label, state: i < at ? 'done' : i === at ? 'active' : 'todo', detail: i === 1 && i <= at ? '90 posts' : null })),
    partial: overview('30d').kpis.slice(0, Math.min(6, at + 1)), result: done ? { ok: true } : null, error: null, credits_charged: 0,
  }
}
