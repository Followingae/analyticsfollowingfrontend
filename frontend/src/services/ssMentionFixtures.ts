/**
 * Dev fixtures for free mentions depth, behind fixturesOn() only: 34 mentions over four months
 * from twelve creators (the same demo creators as Match and the tray).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { foodPic, LOGO } from './ssFixtureMedia'
import type { Range } from './ssDepth'
import type { MentionType, MentionV2, Rights } from './ssMentions'

const DAY = 86_400_000
const NOW = new Date('2026-12-11T09:00:00Z').getTime()
const ymd = (t: number) => new Date(t).toISOString().slice(0, 10)
const av = (i: number) => `https://i.pravatar.cc/240?img=${i}`
const pic = (s: string, _w?: number, _h?: number) => foodPic(s) // eslint-disable-line @typescript-eslint/no-unused-vars
const lbl = (c: number) => Math.round(c / 100).toLocaleString('en-US')
const DAYS: Record<Range, number> = { '7d': 7, '30d': 30, '90d': 90, '12m': 365 }
const WHO: [string, string, number, number, string, boolean][] = [
  ['dxb.slice.diaries', 'Sara M.', 86000, 12, 'cr-1', true], ['cheeseful.layla', 'Layla K.', 42000, 32, 'cr-2', true], ['omar.on.the.go', 'Omar A.', 64000, 53, 'cr-3', true],
  ['friday.feast.fam', 'Noor H.', 15000, 45, 'cr-4', true], ['lina.bites', 'Lina', 38000, 20, 'cr-7', true], ['hessa.cooks', 'Hessa', 23000, 47, 'cr-9', true],
  ['yasmin.snacks', 'Yasmin', 19000, 41, 'cr-11', true], ['abudhabi.eats.out', 'Ahmed', 9800, 60, '', false], ['sam.eats.dxb', 'Sam', 6200, 61, '', false],
  ['the.weekend.table', 'Dana', 31000, 62, '', false], ['mira.k.food', 'Mira', 71000, 44, 'cr-10', true], ['dxb.food.run', 'Faisal', 120000, 14, 'cr-12', true],
]
const CAPS = ['Friday pizza night with the family', 'Stuffed crust, round two', 'Match night sorted', 'Honest review: the new hot honey', 'Late night cravings', 'Kids chose dinner tonight', 'Two for Tuesday, again']
const COMMENTS = [['Need to try this', 'pos'], ['Looks so good', 'pos'], ['Which branch is this?', 'neu'], ['Too much cheese for me', 'neg'], ['Ordered after watching this', 'pos'], ['Price?', 'neu'], ['Best crust in Dubai', 'pos'], ['Delivery took ages last time', 'neg']] as const

let s = 41; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
const TAGS: string[] = ['pizzahutuae', 'mybox', 'pizzahutdubai']
const ITEMS: MentionV2[] = Array.from({ length: 34 }, (_, i) => {
  const w = WHO[Math.floor(r() * r() * WHO.length)]
  const t = NOW - (i * 3.4 + r() * 2) * DAY
  const type = (['reel', 'reel', 'post', 'story', 'carousel'] as MentionType[])[Math.floor(r() * 5)]
  const likes = Math.round(w[2] * (0.02 + r() * 0.05)); const comments = Math.round(likes * (0.02 + r() * 0.03))
  const pos = Math.round(55 + r() * 35); const neg = Math.round(r() * 12)
  const value = Math.round(w[2] * (type === 'reel' ? 7 : 4) + r() * 50000)
  return { id: `mn${i}`, profile_id: w[4] || null, username: w[0], full_name: w[1], avatar: av(w[3]), followers: w[2],
    size: w[2] < 10000 ? 'nano' : w[2] < 100000 ? 'micro' : 'mid', shortcode: `MN${i}x`, url: '#', type, posted_at: new Date(t).toISOString(),
    caption: `${CAPS[i % CAPS.length]} @pizzahutuae`, likes, comments, views: type === 'reel' ? Math.round(likes * (9 + r() * 8)) : null,
    er_pct: +(((likes + comments) / w[2]) * 100).toFixed(2), media: pic(`mention${i}`), est_value_cents: value, est_value_label: lbl(value),
    status: i === 3 ? 'invited' : 'new', rights: (i % 7 === 0 ? 'approved' : i % 4 === 1 ? 'asked' : 'not_asked') as Rights, featured: i % 9 === 0,
    sentiment: type === 'story' ? null : { pos, neu: 100 - pos - neg, neg, score: pos - neg }, in_our_db: w[5],
    source: (i % 5 === 2 ? 'hashtag' : i % 6 === 4 ? 'caption' : 'tagged') as MentionV2['source'],
    ai_check: i % 5 === 2 || i % 6 === 4 ? { confidence: 0.9, seen: i % 2 ? 'logo' : 'product', reason: i % 2 ? 'The Pizza Hut box and logo are clearly visible and the caption describes ordering.' : 'A real dine-in visit: the venue sign and a My Box meal are in the picture.' } : null }
})
ITEMS.forEach((m, i) => { m.prev_id = i > 0 ? ITEMS[i - 1].id : null; m.next_id = i < ITEMS.length - 1 ? ITEMS[i + 1].id : null })

const win = (range: Range) => { const n = DAYS[range] || 30; return { from: NOW - n * DAY, to: NOW, n, window: { from: ymd(NOW - n * DAY), to: ymd(NOW), prev_from: ymd(NOW - 2 * n * DAY), prev_to: ymd(NOW - n * DAY) } } }
const inW = (a: number, z: number) => ITEMS.filter((m) => { const t = +new Date(m.posted_at); return t >= a && t < z })

function overview(range: Range) {
  const w = win(range); const cur = inW(w.from, w.to); const prev = inW(w.from - w.n * DAY, w.from)
  const B = range === '7d' ? 7 : range === '30d' ? 10 : 12; const size = (w.to - w.from) / B
  const buckets = Array.from({ length: B }, (_, i) => ({ d: ymd(w.from + i * size), xs: inW(w.from + i * size, w.from + (i + 1) * size) }))
  const sent = (xs: MentionV2[]) => { const ss = xs.filter((x) => x.sentiment); return ss.length ? Math.round(ss.reduce((a, x) => a + x.sentiment!.score, 0) / ss.length) : null }
  const kpi = (key: string, label: string, unit: string, f: (xs: MentionV2[]) => number | null, spark = true, extra: any = {}) => {
    const v = f(cur); const pv = f(prev)
    return { key, label, unit, value: v, prev: pv, delta_pct: v != null && pv ? +(((v - pv) / pv) * 100).toFixed(1) : null, spark: spark ? buckets.map((b) => ({ d: b.d, v: f(b.xs) ?? 0 })) : [], percentile: null, ...extra }
  }
  const val = (xs: MentionV2[]) => xs.reduce((a, x) => a + (x.est_value_cents || 0), 0)
  const by: Record<string, MentionV2[]> = {}; cur.forEach((m) => { (by[m.username] ||= []).push(m) })
  return { window: w.window, coverage: { from: ITEMS[ITEMS.length - 1].posted_at, to: ITEMS[0].posted_at, mentions: ITEMS.length },
    kpis: [kpi('count', 'Mentions', 'count', (xs) => xs.length), kpi('unique_creators', 'Unique creators', 'count', (xs) => new Set(xs.map((x) => x.username)).size),
      kpi('total_views', 'Views on mentions', 'count', (xs) => xs.reduce((a, x) => a + (x.views || 0), 0) || null),
      kpi('est_value', 'Estimated value', 'aed_cents', (xs) => val(xs) || null, true, { label: lbl(val(cur)) }),
      kpi('avg_sentiment', 'Comment sentiment', 'score', sent, false), kpi('share_in_our_db', 'From creators we work with', 'pct', (xs) => (xs.length ? +((xs.filter((x) => x.in_our_db).length / xs.length) * 100).toFixed(1) : null), false)],
    timeline: buckets.map((b) => ({ d: b.d, reel: b.xs.filter((x) => x.type === 'reel').length, post: b.xs.filter((x) => x.type === 'post').length, carousel: b.xs.filter((x) => x.type === 'carousel').length, story: b.xs.filter((x) => x.type === 'story').length })),
    leaderboard: Object.entries(by).map(([u, xs]) => ({ username: u, full_name: xs[0].full_name, avatar: xs[0].avatar, followers: xs[0].followers, mentions: xs.length,
      views: xs.reduce((a, x) => a + (x.views || 0), 0) || null, er_pct: +(xs.reduce((a, x) => a + (x.er_pct || 0), 0) / xs.length).toFixed(2), last_at: xs[0].posted_at,
      in_our_db: xs[0].in_our_db, invited: xs.some((x) => x.status === 'invited'), profile_id: xs[0].profile_id, est_value_cents: val(xs) })).sort((a, b) => b.mentions - a.mentions || (b.views || 0) - (a.views || 0)) }
}

function wall(range: Range, q: URLSearchParams) {
  const w = win(range); let xs = inW(w.from, w.to)
  const t = q.get('type'), sz = q.get('size'), rt = q.get('rights'), se = q.get('sentiment'), cr = q.get('creator')
  if (t) xs = xs.filter((x) => x.type === t)
  if (sz) xs = xs.filter((x) => x.size === sz)
  if (rt) xs = xs.filter((x) => x.rights === rt)
  const so = q.get('source'); if (so) xs = xs.filter((x) => x.source === so)
  if (cr) xs = xs.filter((x) => x.username === cr)
  if (se) xs = xs.filter((x) => x.sentiment && (se === 'pos' ? x.sentiment.score >= 20 : se === 'neg' ? x.sentiment.score <= -20 : x.sentiment.score > -20 && x.sentiment.score < 20))
  return { window: w.window, total: xs.length, items: xs }
}

function detail(id: string) {
  const i = ITEMS.findIndex((x) => x.id === id)
  if (i < 0) throw Object.assign(new Error('Mention not found'), { status: 404 })
  const m = ITEMS[i]
  const comments = m.type === 'story' ? [] : COMMENTS.map(([text, sentiment], k) => ({ username: ['noor.dxb', 'ahmad_k', 'lulu.eats', 'samir.r', 'fatima.home', 'jay.dubai', 'reem.k', 'zayed.m'][k], text, sentiment }))
  return { mention: m, metrics: { likes: m.likes, comments: m.comments, views: m.views, er_pct: m.er_pct }, metrics_over_time: null, metrics_over_time_reason: 'single_reading',
    comments, comment_split: m.sentiment, why: m.type === 'reel' ? 'A Reel with the product in the first second and a real reaction; it drew twice the comments of their usual post.' : null,
    creator: { username: m.username, full_name: m.full_name, avatar: m.avatar, followers: m.followers, in_our_db: m.in_our_db, profile_id: m.profile_id, mentions: ITEMS.filter((x) => x.username === m.username).length, analysed: m.in_our_db },
    rights: m.rights, prev: i + 1 < ITEMS.length ? ITEMS[i + 1].id : null, next: i > 0 ? ITEMS[i - 1].id : null }
}

export function mentionFixture(p: string, q: URLSearchParams, method: string, body: any): any {
  const range = (q.get('range') || '30d') as Range
  if (p === '/ss/mentions/overview') return overview(range)
  if (p === '/ss/mentions/wall') return wall(range, q)
  if (p === '/ss/mentions/hashtags') { if (method === 'PUT') TAGS.splice(0, TAGS.length, ...(body?.hashtags || [])); return { hashtags: TAGS, rejected: 14 } }
  if (p === '/ss/mentions/rights') return { not_asked: ITEMS.filter((x) => x.rights === 'not_asked'), asked: ITEMS.filter((x) => x.rights === 'asked'), approved: ITEMS.filter((x) => x.rights === 'approved') }
  const rt = p.match(/^\/ss\/mentions\/([^/]+)\/rights$/)
  if (rt && method === 'POST') { const m = ITEMS.find((x) => x.id === rt[1]); if (m) m.rights = body.status; return { id: rt[1], rights: body.status } }
  const d = p.match(/^\/ss\/mentions\/(mn\d+)$/)
  if (d) return detail(d[1])
  return undefined
}
