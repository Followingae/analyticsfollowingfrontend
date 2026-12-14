/**
 * Account "Your year". Never reads Mentions data (ss_mentions belongs to the Mentions module).
 * Creator markers come only from the brand's own co-authored posts. GET /ss/account/year?range=. Real data only: the server returns a section only
 * where it holds the data (brand posts, follower snapshots, creator posts about the brand, GCC moments).
 * FIXTURE ONLY below (preview harness / ?fixtures=1): mirrors a real read of @pizzahutuae on 14 Dec 2026.
 */
import { fixturesOn, ssRaw } from './ssApi'
import type { Range } from './ssDepth'

export interface YearMonth { m: string; posts: number; er_pct: number | null; followers: number | null }
export type YearMarker =
  | { kind: 'creator'; d: string; username: string; url: string | null; avatar: string | null }
  | { kind: 'moment'; d: string; name: string }
export interface YearMoment { name: string; start: string; end: string; skipped: boolean; posts: number; you_x: number | null; peers_x: number | null; peer_posts: number }
export interface Year {
  range: string; from: string; to: string
  coverage: { posts_from: string | null; posts: number; followers_points: number }
  months: YearMonth[]; markers: YearMarker[]; moments: YearMoment[]
}

const CDN = 'https://cdn.following.ae/profiles'
const av = (id: string) => `${CDN}/${id}/avatar-512.webp`
const MONTHS: [string, number, number | null][] = [
  ['2025-12', 0, null], ['2026-01', 0, null], ['2026-02', 0, null], ['2026-03', 0, null], ['2026-04', 0, null], ['2026-05', 0, null],
  ['2026-06', 0, null], ['2026-07', 0, null], ['2026-08', 0, null], ['2026-09', 1, 0.15], ['2026-10', 28, 0.24], ['2026-11', 21, 0.15], ['2026-12', 8, 0.12],
]
/** FIXTURE ONLY. */
function fixture(range: Range): Year {
  const n = range === '12m' ? 13 : range === '90d' ? 4 : 2
  const months = MONTHS.slice(-n).map(([m, posts, er]) => ({ m, posts, er_pct: er, followers: null }))
  const from = months[0].m + '-01'
  const markers: YearMarker[] = ([
    { kind: 'moment', d: '2025-12-02', name: 'UAE National Day' }, { kind: 'moment', d: '2026-02-18', name: 'Ramadan' },
    { kind: 'moment', d: '2026-03-20', name: 'Eid al-Fitr' }, { kind: 'moment', d: '2026-05-27', name: 'Eid al-Adha' },
    { kind: 'moment', d: '2026-09-23', name: 'Saudi National Day' }, { kind: 'moment', d: '2026-11-27', name: 'White Friday' },
    { kind: 'moment', d: '2026-12-02', name: 'UAE National Day' },
    { kind: 'creator', d: '2026-10-19', username: 'hussainbinzayed', url: null, avatar: av('d3d39fbf-a08b-48af-817b-b2d6e8db5b80') },
    { kind: 'creator', d: '2026-11-08', username: 'twins.dubai', url: null, avatar: av('d810f2e4-1b8b-4e08-af08-6989d60d08dd') },
  ] as YearMarker[]).filter((x) => x.d >= from)
  return {
    range, from, to: '2026-12-14',
    coverage: { posts_from: '2026-09-30', posts: 58, followers_points: 1 },
    months, markers,
    moments: [
      { name: 'White Friday', start: '2026-11-27', end: '2026-11-27', skipped: false, posts: 8, you_x: 0.91, peers_x: 1.8, peer_posts: 17 },
      { name: 'UAE National Day', start: '2026-12-02', end: '2026-12-02', skipped: false, posts: 5, you_x: 0.81, peers_x: 0.27, peer_posts: 13 },
    ].filter((m) => m.start >= from),
  }
}

export const ssYear = {
  get: async (range: Range): Promise<Year> => {
    if (fixturesOn()) return fixture(range)
    return (await ssRaw(`/ss/account/year?range=${range}`)) as Year
  },
}
