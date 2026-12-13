/**
 * Dev fixtures for the competitors depth, behind fixturesOn() only. You (pizzahutuae) and the
 * three demo rivals; each brand gets a year of its own posts and of creator posts that tag it.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { foodPic, LOGO } from './ssFixtureMedia'
import type { Post, PostType, Range } from './ssDepth'
import type { Campaign, RivalCreator } from './ssCompetitors'

const DAY = 86_400_000
const NOW = new Date('2026-12-11T09:00:00Z').getTime()
const ymd = (t: number) => new Date(t).toISOString().slice(0, 10)
const pic = (s: string, _w?: number, _h?: number) => foodPic(s) // eslint-disable-line @typescript-eslint/no-unused-vars
const av = (i: number) => `https://i.pravatar.cc/240?img=${i}`
const DAYS: Record<Range, number> = { '7d': 7, '30d': 30, '90d': 90, '12m': 365 }

const BRANDS = [
  { username: 'pizzahutuae', full_name: 'Pizza Hut UAE', logo: LOGO.pizzahutuae, followers: 214000, is_you: true, cadence: 3.2, er: 1.9, reel: 0.5, creators: 0.9 },
  { username: 'dominos.uae.demo', full_name: "Domino's", logo: LOGO.dominosuae, followers: 412000, is_you: false, cadence: 2.1, er: 2.3, reel: 0.68, creators: 1.4 },
  { username: 'papajohns.uae.demo', full_name: 'Papa Johns', logo: LOGO.papajohnsuae, followers: 168000, is_you: false, cadence: 3.6, er: 1.6, reel: 0.42, creators: 0.8 },
  { username: 'shakeshack.demo', full_name: 'Shake Shack', logo: LOGO.shakeshackme, followers: 96000, is_you: false, cadence: 5.0, er: 2.6, reel: 0.3, creators: 0.5 },
]
const POOL: [string, string, number, number, string | null][] = [
  ['dxb.slice.diaries', 'Sara M.', 86000, 12, 'cr-1'], ['cheeseful.layla', 'Layla K.', 42000, 32, 'cr-2'], ['omar.on.the.go', 'Omar A.', 64000, 53, 'cr-3'],
  ['friday.feast.fam', 'Noor H.', 15000, 45, 'cr-4'], ['the.kebab.king', 'Khalid R.', 128000, 59, 'cr-5'], ['mo_eats_uae', 'Mohammed S.', 210000, 68, 'cr-6'],
  ['lina.bites', 'Lina', 38000, 20, 'cr-7'], ['sharjah.bites', 'Huda', 17000, 25, null], ['dxb.food.run', 'Faisal', 120000, 14, 'cr-12'],
  ['hessa.cooks', 'Hessa', 23000, 47, 'cr-9'], ['mira.k.food', 'Mira', 71000, 44, 'cr-10'], ['ahmed.eats.auh', 'Ahmed', 9800, 60, null],
]
const THEMES = ['Product close-up', 'Offers', 'Behind the scenes', 'Creator collab', 'Family moments', 'Football nights']
const CAPS = ['New crust just dropped', 'Two for one Tuesdays', 'Match night box', 'Fresh from the oven', 'Family deal is back', 'Hot honey, try it', 'Our chefs, your order']
const TAGS = ['#pizza', '#dubaifood', '#uaeeats', '#matchnight', '#newmenu', '#dxb', '#familytime']

function rng(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }
const cache: Record<string, { posts: Post[]; tagged: any[] }> = {}
function data(handle: string) {
  if (cache[handle]) return cache[handle]
  const b = BRANDS.find((x) => x.username === handle)!
  const r = rng(handle.length * 977 + handle.charCodeAt(0))
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]
  const posts: Post[] = []
  let t = NOW - DAY
  for (let n = 0; t > NOW - 380 * DAY; n++) {
    t -= (7 / b.cadence) * (0.5 + r()) * DAY
    const d = new Date(t); const hour = pick([12, 13, 17, 19, 20, 21, 22]); d.setUTCHours(hour - 4, Math.floor(r() * 60))
    const type: PostType = r() < b.reel ? 'reel' : r() < 0.5 ? 'carousel' : 'post'
    let er = b.er * (0.6 + r() * 0.8) * (type === 'reel' ? 1.25 : 1)
    const outlier = r() < 0.04; if (outlier) er *= 2.4
    const likes = Math.round(b.followers * er / 100)
    posts.push({ shortcode: `${handle.slice(0, 3).toUpperCase()}${n}`, url: '#', thumb: pic(`${handle}${n}`), thumb_w: 480, thumb_h: 600, type, posted_at: d.toISOString(),
      likes, comments: Math.round(likes * 0.03), views: type === 'reel' ? Math.round(likes * (8 + r() * 6)) : null, er_pct: +er.toFixed(2),
      sentiment: { pos: 70, neu: 22, neg: 8, score: 62 }, theme: pick(THEMES), language: r() < 0.3 ? 'ar' : 'en', collab: r() < 0.2, collab_with: [],
      hashtags: [pick(TAGS), pick(TAGS)], caption: `${pick(CAPS)}.`, is_outlier: outlier })
  }
  // Creator posts come in bursts: a campaign every 5 to 7 weeks, plus a trickle.
  const tagged: any[] = []
  const pool = POOL.filter((_, i) => (i + handle.length) % (b.is_you ? 2 : 3) !== 0 || i < 4)
  for (let c = NOW - 6 * DAY; c > NOW - 365 * DAY; c -= (35 + r() * 14) * DAY) {
    const n = 2 + Math.floor(r() * 4 * b.creators)
    for (let k = 0; k < n; k++) {
      const [u, name] = pick(pool); const at = c - r() * 9 * DAY
      tagged.push({ owner: u, owner_name: name, at: new Date(at).toISOString(), t: at, type: r() < 0.7 ? 'reel' : 'post', views: Math.round(8000 + r() * 90000), paid: r() < 0.5, hashtags: [`#${handle.split('.')[0]}`, pick(TAGS)] })
    }
  }
  for (let k = 0; k < 10 * b.creators; k++) { const [u, name] = pick(pool); const at = NOW - r() * 360 * DAY; tagged.push({ owner: u, owner_name: name, at: new Date(at).toISOString(), t: at, type: 'reel', views: Math.round(5000 + r() * 30000), paid: false, hashtags: [pick(TAGS)] }) }
  tagged.sort((a, z) => z.t - a.t)
  return (cache[handle] = { posts, tagged })
}

const win = (range: Range) => { const n = DAYS[range] || 30; return { from: NOW - n * DAY, to: NOW, n, window: { from: ymd(NOW - n * DAY), to: ymd(NOW), prev_from: ymd(NOW - 2 * n * DAY), prev_to: ymd(NOW - n * DAY) } } }
const inW = <T extends { posted_at?: string; t?: number }>(xs: T[], a: number, z: number) => xs.filter((x) => { const t = x.t ?? +new Date(x.posted_at!); return t >= a && t < z })
const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null)
const r2 = (v: number | null, d = 2) => (v == null ? null : +v.toFixed(d))

function metrics(h: string, a: number, z: number, weeks: number) {
  const d = data(h); const b = BRANDS.find((x) => x.username === h)!
  const cur = inW(d.posts, a, z); const tg = inW(d.tagged, a, z); const reels = cur.filter((p) => p.type === 'reel')
  return { followers: b.followers, er_pct: r2(avg(cur.map((p) => p.er_pct)), 3), posts_per_week: r2(cur.length / weeks, 1),
    avg_reel_views: reels.length ? Math.round(avg(reels.map((p) => p.views || 0))!) : null, reel_share_pct: cur.length ? r2((reels.length / cur.length) * 100, 1) : null,
    creator_posts: tg.length, unique_creators: new Set(tg.map((x) => x.owner)).size, creator_views: tg.reduce((s, x) => s + x.views, 0) || null }
}
const LABELS: [string, string, string | null][] = [['followers', 'Followers', 'max'], ['er_pct', 'Engagement rate', 'max'], ['posts_per_week', 'Posts per week', 'max'],
  ['avg_reel_views', 'Average Reel views', 'max'], ['reel_share_pct', 'Share of Reels', null], ['creator_posts', 'Creator posts', 'max'], ['unique_creators', 'Creators', 'max'], ['creator_views', 'Views on creator posts', 'max']]

function heat(posts: Post[]) {
  const sum = Array.from({ length: 7 }, () => Array(24).fill(0)); const counts = Array.from({ length: 7 }, () => Array(24).fill(0))
  for (const p of posts) { const d = new Date(p.posted_at); const wd = (d.getUTCDay() + 6) % 7; const hr = (d.getUTCHours() + 4) % 24; sum[wd][hr] += p.er_pct; counts[wd][hr]++ }
  const grid = sum.map((row, i) => row.map((s, hr) => (counts[i][hr] ? +(s / counts[i][hr]).toFixed(2) : null)))
  const best: any[] = []; grid.forEach((row, wd) => row.forEach((v, hr) => { if (v != null) best.push({ weekday: wd, hour: hr, avg_er: v, n: counts[wd][hr] }) }))
  best.sort((a, z) => z.avg_er - a.avg_er)
  return { heatmap: grid, counts, best_slots: best.slice(0, 3) }
}

function ext(range: Range) {
  const w = win(range)
  const buckets = range === '7d' ? 7 : range === '30d' ? 10 : range === '90d' ? 13 : 12
  const size = (w.to - w.from) / buckets
  const sov_series = Array.from({ length: buckets }, (_, i) => {
    const row: any = { d: ymd(w.from + i * size) }
    for (const b of BRANDS) row[b.username] = inW(data(b.username).tagged, w.from + i * size, w.from + (i + 1) * size).length
    return row
  })
  const mets = Object.fromEntries(BRANDS.map((b) => [b.username, metrics(b.username, w.from, w.to, w.n / 7)])) as Record<string, any>
  const tot = Object.values(mets).reduce((s, m) => s + m.creator_posts, 0)
  const rows = LABELS.map(([key, label, better]) => {
    const values = Object.fromEntries(BRANDS.map((b) => [b.username, mets[b.username][key]]))
    const known = Object.entries(values).filter(([, v]) => v != null) as [string, number][]
    return { metric: key, label, values, best: better && known.length ? known.sort((a, z) => z[1] - a[1])[0][0] : null }
  })
  const brands = BRANDS.map((b, i) => ({ username: b.username, full_name: b.full_name, logo: b.logo, followers: b.followers, is_you: b.is_you, alert: i === 1,
    prev_id: i > 0 ? BRANDS[i - 1].username : null, next_id: i < BRANDS.length - 1 ? BRANDS[i + 1].username : null }))
  const feed = [
    { at: '2026-12-10T18:00:00Z', handle: 'dominos.uae.demo', kind: 'new_creators', value: 3, creators: ['mo_eats_uae', 'the.kebab.king', 'lina.bites'], text: "Domino's worked with 3 new creators this week" },
    { at: '2026-12-09T12:00:00Z', handle: 'shakeshack.demo', kind: 'cadence', value: 40, text: 'Shake Shack posted 7 times this week, up 40%' },
    { at: '2026-12-08T20:00:00Z', handle: 'papajohns.uae.demo', kind: 'viral_post', value: 3.4, shortcode: 'PAP2', text: 'A Reel from Papa Johns did 3.4 times their usual engagement' },
    { at: '2026-12-05T10:00:00Z', handle: 'dominos.uae.demo', kind: 'campaign', value: 6, text: "Domino's ran a creator push: 6 creators between 2026-11-27 and 2026-12-05" },
    { at: '2026-12-03T09:00:00Z', handle: 'papajohns.uae.demo', kind: 'format', value: 28, text: 'Papa Johns moved towards Reels: 64% of the last two weeks' },
  ]
  return { set: { id: 'cs1', status: 'ready' }, window: w.window, brands, sov_series,
    sov_now: BRANDS.map((b) => ({ username: b.username, logo: b.logo, is_you: b.is_you, share_pct: tot ? +((mets[b.username].creator_posts / tot) * 100).toFixed(1) : null, creator_posts: mets[b.username].creator_posts, views: mets[b.username].creator_views })),
    compare: { rows }, feed }
}

function campaigns(tagged: any[]): Campaign[] {
  const ts = [...tagged].sort((a, z) => a.t - z.t); const groups: any[][] = []; let cur: any[] = []
  for (const x of ts) { if (cur.length && (x.t - cur[cur.length - 1].t) / DAY > 10) { groups.push(cur); cur = [] } cur.push(x) }
  if (cur.length) groups.push(cur)
  return groups.filter((g) => new Set(g.map((x) => x.owner)).size >= 2).map((g) => {
    const tags: Record<string, number> = {}; g.forEach((x) => x.hashtags.forEach((h: string) => { tags[h] = (tags[h] || 0) + 1 }))
    return { id: `${ymd(g[0].t)}_${g.length}`, from: ymd(g[0].t), to: ymd(g[g.length - 1].t), creators: [...new Set(g.map((x) => x.owner as string))].sort(), posts: g.length,
      views: g.reduce((s, x) => s + x.views, 0), paid_posts: g.filter((x) => x.paid).length, hashtags: Object.entries(tags).sort((a, z) => z[1] - a[1]).map(([h]) => h).slice(0, 6), shortcodes: [] }
  }).reverse()
}

const SELL: Record<string, number> = { 'cr-1': 420000, 'cr-2': 260000, 'cr-3': 340000, 'cr-4': 110000, 'cr-5': 640000, 'cr-6': 900000, 'cr-7': 240000, 'cr-9': 160000, 'cr-10': 380000, 'cr-12': 520000 }
const band = (c: number) => c < 250000 ? { band: 'under_2500', band_label: 'Under 2,500' } : c < 800000 ? { band: '2500_8000', band_label: '2,500 to 8,000' } : { band: '8000_20000', band_label: '8,000 to 20,000' }

function deep(handle: string, range: Range) {
  const b = BRANDS.find((x) => x.username === handle)
  if (!b || b.is_you) throw Object.assign(new Error('That account is not in your competitor set'), { status: 404 })
  const w = win(range); const d = data(handle); const you = data('pizzahutuae')
  const cur = inW(d.posts, w.from, w.to); const tg = inW(d.tagged, w.from, w.to)
  const them = metrics(handle, w.from, w.to, w.n / 7) as any; const yo = metrics('pizzahutuae', w.from, w.to, w.n / 7) as any
  const h2h = LABELS.map(([k, l]) => ({ metric: k, label: l, them: them[k], you: yo[k], delta_pct: them[k] && yo[k] != null ? +(((yo[k] - them[k]) / them[k]) * 100).toFixed(1) : null }))
  const ranked = [...cur].sort((a, z) => z.er_pct - a.er_pct)
  const by: Record<string, any[]> = {}; tg.forEach((x) => { (by[x.owner] ||= []).push(x) })
  const creators: RivalCreator[] = Object.entries(by).map(([u, xs]) => {
    const p = POOL.find((x) => x[0] === u)!; const id = p[4]; const weeks = new Set(xs.map((x) => Math.floor(x.t / (7 * DAY))))
    return { username: u, full_name: p[1], avatar: av(p[3]), followers: p[2], posts_for_them: xs.length, first_at: xs[xs.length - 1].at, last_at: xs[0].at, rehire: weeks.size >= 2,
      paid_guess: xs.some((x) => x.paid) ? 'paid' : 'organic', views: xs.reduce((s, x) => s + x.views, 0),
      price: id ? { ...band(SELL[id]), from_cents: SELL[id], from_label: Math.round(SELL[id] / 100).toLocaleString('en-US') } : null,
      price_on_request: false, in_our_db: !!id, profile_id: id, timeline: xs.map((x) => x.at).reverse() } as RivalCreator
  }).sort((a, z) => z.posts_for_them - a.posts_for_them || (z.followers || 0) - (a.followers || 0))
  const fm = (['reel', 'carousel', 'post'] as PostType[]).map((t) => { const s = cur.filter((p) => p.type === t); return s.length ? { type: t, n: s.length, share: +(s.length / cur.length).toFixed(3), avg_er: r2(avg(s.map((p) => p.er_pct)), 3), avg_views: s[0].views != null ? Math.round(avg(s.map((p) => p.views || 0))!) : null } : null }).filter(Boolean)
  const th: Record<string, Post[]> = {}; cur.forEach((p) => { (th[p.theme] ||= []).push(p) })
  const names = BRANDS.filter((x) => !x.is_you).map((x) => x.username); const i = names.indexOf(handle)
  const spark = (f: (ps: Post[]) => number | null) => Array.from({ length: 10 }, (_, k) => { const a = w.from + k * (w.to - w.from) / 10; return { d: ymd(a), v: +(f(inW(d.posts, a - 14 * DAY, a + (w.to - w.from) / 10)) ?? 0).toFixed(2) } })
  const kp = (key: string, label: string, unit: string, f: (ps: Post[]) => number | null) => {
    const v = f(cur); const pv = f(inW(d.posts, w.from - w.n * DAY, w.from))
    return { key, label, unit, value: v == null ? null : +v.toFixed(2), prev: pv == null ? null : +pv.toFixed(2), delta_pct: v != null && pv ? +(((v - pv) / pv) * 100).toFixed(1) : null, spark: spark(f), percentile: null }
  }
  const hh = heat(cur)
  return { window: w.window, coverage: { from: ymd(NOW - 365 * DAY), to: ymd(NOW), posts: d.posts.length },
    profile: { username: handle, full_name: b.full_name, avatar: b.logo, followers: b.followers, posts_count: d.posts.length + 800, verified: true },
    alert: handle === 'dominos.uae.demo', nav: { prev: i > 0 ? names[i - 1] : null, next: i < names.length - 1 ? names[i + 1] : null },
    header: { kpis: [
      { ...kp('followers', 'Followers', 'count', () => b.followers), value: b.followers, prev: Math.round(b.followers * 0.97), delta_pct: 3.1, spark: Array.from({ length: 10 }, (_, k) => ({ d: ymd(w.from + k * DAY * w.n / 10), v: Math.round(b.followers * (0.97 + k * 0.003)) })) },
      kp('er', 'Engagement rate', 'pct', (ps) => avg(ps.map((p) => p.er_pct))),
      kp('posts_per_week', 'Posts a week', 'per_week', (ps) => ps.length / Math.max(1, w.n / 7)),
      kp('avg_reel_views', 'Views per Reel', 'count', (ps) => avg(ps.filter((p) => p.views).map((p) => p.views!))),
    ], vs_you: h2h },
    content: { posts: cur, formats: fm, themes: Object.entries(th).map(([theme, ps]) => ({ theme, n: ps.length, avg_er: r2(avg(ps.map((p) => p.er_pct)), 3), avg_views: null })).sort((a, z) => z.n - a.n),
      best: ranked.slice(0, 6), worst: ranked.slice(-6).reverse(), ...hh },
    creators, campaigns: campaigns(tg),
    timing: { theirs: hh.heatmap, yours: heat(inW(you.posts, w.from, w.to)).heatmap, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    h2h, top_posts: { theirs: ranked.slice(0, 6), yours: [...inW(you.posts, w.from, w.to)].sort((a, z) => z.er_pct - a.er_pct).slice(0, 6) } }
}

function overlap(range: Range) {
  const w = win(range); const who: Record<string, Set<string>> = {}
  for (const b of BRANDS) for (const x of inW(data(b.username).tagged, w.from, w.to)) (who[x.owner] ||= new Set()).add(b.username)
  const handles = BRANDS.map((b) => b.username)
  const matrix = handles.map((a) => handles.map((z) => Object.values(who).filter((s) => s.has(a) && (a === z || s.has(z))).length))
  const creators = Object.entries(who).filter(([, s]) => s.size >= 2).map(([u, s]) => { const p = POOL.find((x) => x[0] === u)!
    return { username: u, rivals: [...s].sort(), avatar: av(p[3]), followers: p[2], in_our_db: !!p[4], profile_id: p[4] } }).sort((a, z) => z.rivals.length - a.rivals.length)
  return { window: w.window, handles, matrix, creators }
}

export function competitorFixture(p: string, q: URLSearchParams, method: string, body: any): any {
  const range = (q.get('range') || '30d') as Range
  if (p === '/ss/competitors' && method === 'GET' && q.get('range')) return ext(range)
  if (p === '/ss/competitors/overlap') return overlap(range)
  const a = p.match(/^\/ss\/competitors\/([^/]+)\/alert$/)
  if (a) return { username: a[1], alert: !!body?.on }
  const m = p.match(/^\/ss\/competitors\/([^/]+)$/)
  if (m && method === 'GET' && m[1] !== 'suggest' && m[1] !== 'resolve') return deep(decodeURIComponent(m[1]), range)
  return undefined
}
