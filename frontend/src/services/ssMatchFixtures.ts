/**
 * Dev fixtures for Creator Match depth, behind fixturesOn() only. Twelve demo creators (the
 * selection fixtures' six first, so the tray shows them by name); a search job reveals four
 * per poll; the creator deep dive is built from seeded posts.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { foodPic, LOGO } from './ssFixtureMedia'
import type { Post, PostType } from './ssDepth'
import type { MatchItem } from './ssMatch'

const DAY = 86_400_000
const NOW = new Date('2026-12-11T09:00:00Z').getTime()
const ymd = (t: number) => new Date(t).toISOString().slice(0, 10)
const av = (i: number) => `https://i.pravatar.cc/240?img=${i}`
const pic = (s: string, _w?: number, _h?: number) => foodPic(s) // eslint-disable-line @typescript-eslint/no-unused-vars
const lbl = (c: number) => Math.round(c / 100).toLocaleString('en-US')
const band = (c: number) => c < 250000 ? { band: 'under_2500', band_label: 'Under 2,500' } : c < 800000 ? { band: '2500_8000', band_label: '2,500 to 8,000' } : { band: '8000_20000', band_label: '8,000 to 20,000' }

type Row = [string, string, number, number, string | null, string, string, number, number | null, string[]]
// handle, name, followers, avatar, profile id, city, niche, ER, reel sell cents (null = on request), rivals
const ROWS: Row[] = [
  ['dxb.slice.diaries', 'Sara M.', 86000, 12, 'cr-1', 'Dubai', 'Food', 4.1, 650000, ['dominos.uae.demo']],
  ['cheeseful.layla', 'Layla K.', 42000, 32, 'cr-2', 'Dubai', 'Food', 5.3, 380000, ['papajohns.uae.demo']],
  ['omar.on.the.go', 'Omar A.', 64000, 53, 'cr-3', 'Abu Dhabi', 'Lifestyle', 3.6, 520000, []],
  ['friday.feast.fam', 'Noor H.', 15000, 45, 'cr-4', 'Sharjah', 'Family', 6.8, 160000, ['shakeshack.demo']],
  ['the.kebab.king', 'Khalid R.', 128000, 59, 'cr-5', 'Dubai', 'Food', 2.9, 980000, ['dominos.uae.demo', 'papajohns.uae.demo']],
  ['mo_eats_uae', 'Mohammed S.', 210000, 68, 'cr-6', 'Dubai', 'Food', 2.4, 1450000, ['dominos.uae.demo']],
  ['lina.bites', 'Lina', 38000, 20, 'cr-7', 'Dubai', 'Food', 4.8, 300000, []],
  ['rana.eats.dxb', 'Rana', 52000, 25, 'cr-8', 'Dubai', 'Food', 3.9, null, []],
  ['hessa.cooks', 'Hessa', 23000, 47, 'cr-9', 'Abu Dhabi', 'Home cooking', 5.9, 210000, []],
  ['mira.k.food', 'Mira', 71000, 44, 'cr-10', 'Dubai', 'Food', 3.2, 560000, ['dominos.uae.demo']],
  ['yasmin.snacks', 'Yasmin', 19000, 41, 'cr-11', 'Sharjah', 'Snacks', 6.1, 140000, []],
  ['dxb.food.run', 'Faisal', 120000, 14, 'cr-12', 'Dubai', 'Food', 2.7, 870000, ['shakeshack.demo']],
]
const BRANDS = [['kfc.uae.demo', 'KFC'], ['shakeshack.uae.demo', 'Shake Shack'], ['talabat.demo', 'talabat'], ['careem.demo', 'Careem'], ['carrefour.demo', 'Carrefour'], ['nandos.uae.demo', "Nando's"]]

function item(r: Row, i: number): MatchItem {
  const [u, name, f, a, id, city, niche, er, sell, rivals] = r
  const fit = 96 - i * 4 - (i % 3)
  const reasons = [rivals.length ? `Posts for ${rivals.length > 1 ? 'two of your rivals' : rivals[0].split('.')[0]}` : `${niche} creator in ${city}`,
    `${er}% engagement, ${er > 4 ? 'above' : 'near'} the average for their size`, i % 2 ? 'Mostly Reels, which work for you' : 'Arabic and English captions']
  return { pid: `p${i}`, profile_id: id, username: u, full_name: name, avatar: av(a), followers: f, er_pct: er, avg_views: Math.round(f * (0.4 + (i % 4) * 0.15)),
    location: city, gender: i % 3 === 2 ? 'male' : 'female', languages: i % 2 ? ['English'] : ['English', 'Arabic'], categories: [niche],
    score: fit, brand_fit_pct: fit, audience_match_pct: null, audience_match_reason: 'after_instagram_approval', sentiment: 60 + (i * 7) % 30,
    worked_with_rivals: rivals, posted_about_you: i === 1 || i === 3, reasons,
    price: sell ? { from_cents: sell, label: lbl(sell), deliverable: 'reel', ...band(sell), from_label: lbl(sell) } as any : null, price_on_request: !sell,
    past_collabs: BRANDS.slice(i % 3, (i % 3) + 2 + (i % 2)).map(([b], k) => ({ username: b, logo: av(30 + k + i) })) }
}
const ITEMS = ROWS.map(item)
let polls = 0
const steps = (k: number) => [['reading_brief', 'Reading your brief'], ['scanning', 'Scanning our creators'], ['ranking', 'Ranking by fit'], ['revealing', 'Revealing your shortlist']]
  .map(([key, label], i) => ({ key, label, state: i < k ? 'done' : i === k ? 'active' : 'todo',
    detail: i === 1 && k > 1 ? 'Scanned 1,284 bookable creators' : i === 2 && k > 2 ? `Shortlisted ${ITEMS.length} of 1,284` : null }))

function job() {
  polls++
  const k = Math.min(polls, 4)
  const shown = polls <= 3 ? 0 : Math.min(ITEMS.length, (polls - 3) * 4)
  const done = shown >= ITEMS.length && polls > 6
  return { id: 'job-match', kind: 'match', status: done ? 'done' : 'running', progress: done ? 100 : Math.min(95, polls * 14),
    steps: done ? steps(5) : steps(k), partial: ITEMS.slice(0, shown), result: done ? { search_id: 's2', count: ITEMS.length, scanned: 1284 } : null, error: null, credits_charged: done ? 10 : 0 }
}

function posts(handle: string): Post[] {
  let s = handle.length * 131; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
  const row = ROWS.find((x) => x[0] === handle) || ROWS[0]
  return Array.from({ length: 40 }, (_, n) => {
    const t = NOW - (n * 3.2 + r() * 2) * DAY; const type: PostType = r() < 0.7 ? 'reel' : r() < 0.5 ? 'carousel' : 'post'
    const er = +(row[7] * (0.6 + r() * 0.9)).toFixed(2); const likes = Math.round(row[2] * er / 100)
    const brand = r() < 0.25 ? BRANDS[Math.floor(r() * BRANDS.length)][0] : null
    return { shortcode: `${handle.slice(0, 3).toUpperCase()}${n}`, url: '#', thumb: pic(`${handle}${n}`), thumb_w: 480, thumb_h: 600, type, posted_at: new Date(t).toISOString(),
      likes, comments: Math.round(likes * 0.04), views: type === 'reel' ? Math.round(likes * (9 + r() * 6)) : null, er_pct: er, sentiment: { pos: 72, neu: 20, neg: 8, score: 64 },
      theme: ['Food review', 'Day in my life', 'Recipe', 'Restaurant visit', 'Brand collab'][Math.floor(r() * 5)], language: r() < 0.4 ? 'ar' : 'en', collab: !!brand, collab_with: brand ? [brand] : [],
      hashtags: ['#dubaifood', '#uaeeats'], caption: brand ? `Trying the new menu with @${brand}` : 'Weekend eats round-up.', is_outlier: r() < 0.05 } as Post
  })
}

function creator(handle: string) {
  const i = ROWS.findIndex((x) => x[0] === handle)
  if (i < 0) throw Object.assign(new Error('We have not read this creator’s posts yet'), { status: 404 })
  const r = ROWS[i]; const it = ITEMS[i]; const ps = posts(handle)
  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)
  const cur = ps.filter((p) => +new Date(p.posted_at) > NOW - 90 * DAY); const prev = ps.filter((p) => +new Date(p.posted_at) <= NOW - 90 * DAY)
  const kp = (key: string, label: string, unit: string, f: (x: Post[]) => number) => { const v = f(cur); const pv = f(prev)
    return { key, label, unit, value: +v.toFixed(2), prev: +pv.toFixed(2), delta_pct: pv ? +(((v - pv) / pv) * 100).toFixed(1) : null,
      spark: Array.from({ length: 10 }, (_, k) => ({ d: ymd(NOW - (9 - k) * 9 * DAY), v: +f(ps.slice(k * 3, k * 3 + 8)).toFixed(2) })), percentile: 50 + (i * 9) % 45, peer_n: 120 } }
  const sell = r[8]
  const fm = (['reel', 'carousel', 'post'] as PostType[]).map((t) => { const s = ps.filter((p) => p.type === t); return s.length ? { type: t, n: s.length, share: +(s.length / ps.length).toFixed(3), avg_er: +avg(s.map((p) => p.er_pct)).toFixed(2), avg_views: t === 'reel' ? Math.round(avg(s.map((p) => p.views || 0))) : null } : null }).filter(Boolean)
  const th: Record<string, Post[]> = {}; ps.forEach((p) => { (th[p.theme] ||= []).push(p) })
  return { window: { from: ymd(NOW - 90 * DAY), to: ymd(NOW), prev_from: ymd(NOW - 180 * DAY), prev_to: ymd(NOW - 90 * DAY) }, coverage: { from: ymd(+new Date(ps[ps.length - 1].posted_at)), to: ymd(NOW), posts: ps.length },
    profile: { username: handle, full_name: r[1], avatar: av(r[3]), followers: r[2], posts_count: 640, verified: i % 4 === 0, bio: `${r[6]} in ${r[5]}. Honest reviews, no filters.` },
    kpis: [{ ...kp('followers', 'Followers', 'count', () => r[2]), value: r[2], prev: Math.round(r[2] * 0.94), delta_pct: 6.4 },
      kp('er', 'Engagement rate', 'pct', (x) => avg(x.map((p) => p.er_pct))), kp('avg_reel_views', 'Views per Reel', 'count', (x) => avg(x.filter((p) => p.views).map((p) => p.views!))),
      kp('posts_per_week', 'Posts a week', 'per_week', (x) => x.length / 13)],
    audience: null, audience_reason: 'follower_sampling_not_run', posts: ps.slice(0, 24), formats: fm,
    themes: Object.entries(th).map(([theme, x]) => ({ theme, n: x.length, avg_er: +avg(x.map((p) => p.er_pct)).toFixed(2), avg_views: null })).sort((a, b) => b.n - a.n),
    brands: [...BRANDS.slice(i % 3, (i % 3) + 4), ...r[9].map((u) => [u, u.split('.')[0]])].map(([u, n], k) => ({ username: u, name: n, logo: av(30 + k + i), posts: 1 + ((k * 3 + i) % 5),
      first_at: ymd(NOW - (300 - k * 50) * DAY), last_at: ymd(NOW - (60 - k * 10) * DAY), signals: k % 2 ? ['paid partnership'] : ['tag'] })),
    sentiment: { pos: 720, neu: 210, neg: 70, n: 1000, score: 65 },
    price: sell ? { ...band(sell), from_cents: sell, from_label: lbl(sell) } : null,
    price_by_deliverable: sell ? { reel: { cents: sell, label: lbl(sell) }, story: { cents: Math.round(sell * 0.28), label: lbl(sell * 0.28) }, post: { cents: Math.round(sell * 0.65), label: lbl(sell * 0.65) }, carousel: { cents: Math.round(sell * 0.75), label: lbl(sell * 0.75) } } : null,
    price_on_request: !sell, in_our_db: true, profile_id: r[4], reasons: it.reasons }
}

function compare(ids: string[]) {
  const cr = ids.map((x) => ROWS.findIndex((r) => r[4] === x || r[0] === x)).filter((i) => i >= 0).map((i) => { const r = ROWS[i]; const it = ITEMS[i]
    return { profile_id: r[4]!, username: r[0], full_name: r[1], avatar: av(r[3]), followers: r[2], er_pct: r[7], avg_views: it.avg_views, avg_likes: Math.round(r[2] * r[7] / 100), avg_comments: Math.round(r[2] * r[7] / 2500),
      posts_per_week: 2 + (i % 4), location: r[5], gender: it.gender, languages: it.languages, categories: it.categories, sentiment: it.sentiment,
      price: r[8] ? { ...band(r[8]), from_cents: r[8], from_label: lbl(r[8]) } : null, prices: r[8] ? { reel: lbl(r[8]), story: lbl(r[8] * 0.28), post: lbl(r[8] * 0.65) } : null } })
  const M: [string, string, string | null][] = [['followers', 'Followers', 'max'], ['er_pct', 'Engagement rate', 'max'], ['avg_views', 'Average views', 'max'], ['avg_likes', 'Average likes', 'max'],
    ['avg_comments', 'Average comments', 'max'], ['posts_per_week', 'Posts per week', null], ['sentiment', 'Comment sentiment', 'max'], ['location', 'Based in', null]]
  const rows = M.map(([k, l, b]) => { const values = Object.fromEntries(cr.map((c) => [c.username, (c as any)[k]])); const num = Object.entries(values).filter(([, v]) => typeof v === 'number') as [string, number][]
    return { metric: k, label: l, values, best: b && num.length ? num.sort((a, z) => z[1] - a[1])[0][0] : null } })
  rows.push({ metric: 'price', label: 'From', values: Object.fromEntries(cr.map((c) => [c.username, c.price?.from_label ?? null])), best: null })
  return { creators: cr, rows }
}

const SEARCHES = [
  { id: 's2', name: 'January family push', query: { goal: 'sales', budget_band: '5k_20k', location: 'Dubai', niche: 'Food' }, results_count: 12, created_at: '2026-12-10T09:00:00+04:00' },
  { id: 's1', name: null, query: { goal: 'awareness', budget_band: '20k_50k', location: 'All UAE' }, results_count: 9, created_at: '2026-12-02T09:00:00+04:00' },
]

export function matchFixture(p: string, q: URLSearchParams, method: string, body: any): any {
  if (p === '/ss/match/search' && method === 'POST') { polls = 0; return { job_id: 'job-match', cost: 10 } }
  if (p === '/ss/jobs/job-match') return job()
  if (p === '/ss/match/searches') return { items: SEARCHES }
  const s = p.match(/^\/ss\/match\/searches\/([^/]+)(\/name)?$/)
  if (s && s[2]) { const x = SEARCHES.find((y) => y.id === s[1]); if (x) x.name = body?.name; return { id: s[1], name: body?.name } }
  if (s) return { search_id: s[1], items: s[1] === 's1' ? ITEMS.slice(3) : ITEMS }
  if (p === '/ss/match/compare') return compare((q.get('ids') || '').split(','))
  const c = p.match(/^\/ss\/(?:match\/creator|creators)\/([^/]+)$/)
  if (c) return creator(decodeURIComponent(c[1]))
  return undefined
}
