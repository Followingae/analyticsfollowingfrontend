/**
 * Creator Marketing Audit (Account Intelligence). GET /ss/account/audit.
 * Fixtures answer in the preview harness and in ?fixtures=1 tabs; ?state=audit_* picks a state.
 * The ready fixture mirrors a real read of @pizzahutuae against food brands in the GCC (13 Dec 2026).
 */
import { fixturesOn, ssRaw } from './ssApi'

export type AuditModule = 'match' | 'planner' | 'briefs'

export interface AuditCreator {
  username: string; full_name: string | null; avatar: string | null; followers: number | null
  imd_id: string | null; bookable: boolean; from_cents: number | null
  posts?: number; lift_pct?: number | null; verdict?: 'rebook' | 'drop' | null; where?: 'your_feed' | 'their_feed' | 'both'
  signals?: string[]; past_collab?: boolean
}
export interface AuditDim {
  dim: 'faces' | 'language' | 'format' | 'day' | 'hour'; winner: string; lift_pct: number; n: number
  brand_share_pct: number | null; peer_share_pct: number | null
  rows: { key: string; label: string; n: number; lift_pct: number }[]
}
export interface AuditHook { username?: string | null; hook: string; type: string; x_avg: number; url: string; style?: string }
export interface AuditMove { key: string; module: AuditModule; cta: string; title: string; line: string; params: Record<string, unknown> }

export interface Audit {
  state: 'ready' | 'pending' | 'missing' | 'none'
  handle?: string; generated_at?: string; prices_hidden?: boolean
  basis?: { category: string | null; region: string; peers_n: number; brand_posts: number; peers: { username: string; logo: string | null }[] }
  ugc?: { state: 'ready' | 'no_peers' | 'unreadable'; brand_pct: number | null; brand_known: number; brand_posts: number; peers_n: number
    peer_median_pct?: number; peer_top_pct?: number; gap_pts?: number; peer_ugc_lift_pct?: number
    leaders?: { username: string; logo: string | null; pct: number }[] }
  wins?: { state: 'ready' | 'no_peers'; peers_n: number; posts_n?: number; dims?: AuditDim[]; hooks?: { peers: AuditHook[]; brand: AuditHook[] } }
  collabs?: { state: 'ready' | 'none'; baseline_er_pct: number | null; items: AuditCreator[]; rebook_n: number; drop_n: number }
  love?: { state: 'ready' | 'none'; items: AuditCreator[]; total: number; seen_n: number }
  earned?: { state: 'ready' | 'none' | 'hidden'; total_cents?: number; posts: number; priced_exact?: number; priced_by_band?: number; unpriced?: number }
  moves?: AuditMove[]
}

const CDN = 'https://cdn.following.ae/profiles'
const PEERS = [
  { username: 'mcdonaldsuae', logo: `${CDN}/d5de4861-b022-49d7-bfad-7fd08114e10d/avatar-512.webp` },
  { username: 'shakeshackme', logo: `${CDN}/65dc07ab-91df-4954-be14-b4bd6816905b/avatar-512.webp` },
  { username: 'papajohnsuae', logo: `${CDN}/3948fcd2-cfab-4ac0-8d25-1bc81f29d616/avatar-512.webp` },
]
const C = (u: string, full: string, avatar: string, followers: number, from: number | null, extra: Partial<AuditCreator>): AuditCreator =>
  ({ username: u, full_name: full, avatar: `${CDN}/${avatar}/avatar-512.webp`, followers, imd_id: u, bookable: from != null, from_cents: from, ...extra })

export const FX_AUDIT: Audit = {
  state: 'ready', handle: 'pizzahutuae', generated_at: '2026-12-13T09:00:00Z',
  basis: { category: 'food', region: 'gcc', peers_n: 3, brand_posts: 58, peers: PEERS },
  ugc: { state: 'ready', brand_pct: 15, brand_known: 53, brand_posts: 58, peers_n: 3, peer_median_pct: 11, peer_top_pct: 22, gap_pts: 7,
    peer_ugc_lift_pct: 41, leaders: [{ ...PEERS[1], pct: 22 }, { ...PEERS[0], pct: 11 }, { ...PEERS[2], pct: 0 }] },
  wins: {
    state: 'ready', peers_n: 3, posts_n: 132,
    dims: [
      { dim: 'format', winner: 'Reels', lift_pct: 18, n: 46, brand_share_pct: 48, peer_share_pct: 62, rows: [] },
      { dim: 'language', winner: 'English captions', lift_pct: 15, n: 58, brand_share_pct: 62, peer_share_pct: 45, rows: [] },
      { dim: 'hour', winner: '12:00 to 15:00', lift_pct: 93, n: 22, brand_share_pct: 40, peer_share_pct: 17, rows: [] },
      { dim: 'day', winner: 'Tuesday', lift_pct: 60, n: 10, brand_share_pct: 24, peer_share_pct: 8, rows: [] },
      { dim: 'faces', winner: 'People in the frame', lift_pct: 12, n: 44, brand_share_pct: 15, peer_share_pct: 33, rows: [] },
    ],
    hooks: {
      peers: [
        { username: 'papajohnsuae', hook: 'Even villains have good taste. And even better taste in deals', type: 'reel', x_avg: 12.5, url: 'https://www.instagram.com/p/Df9OFxnyjWV/', style: 'offer' },
        { username: 'mcdonaldsuae', hook: 'kevin is locked in, but the Home Alone Meal is out now', type: 'reel', x_avg: 12, url: 'https://www.instagram.com/p/DgHam98Mo2o/', style: 'new launch' },
        { username: 'papajohnsuae', hook: 'Long night ahead? We have got your side quest covered', type: 'reel', x_avg: 7.9, url: 'https://www.instagram.com/p/Df6muJ6irna/', style: 'question' },
      ],
      brand: [
        { hook: 'Solo Date Series, Part 2', type: 'reel', x_avg: 6.3, url: 'https://www.instagram.com/p/Df94kXVI13P/', style: 'creator voice' },
        { hook: 'One pizza to rule them all', type: 'reel', x_avg: 5.1, url: 'https://www.instagram.com/p/DemfM00SvmZ/', style: 'product name' },
      ],
    },
  },
  collabs: {
    state: 'ready', baseline_er_pct: 0.13, rebook_n: 2, drop_n: 2,
    items: [
      C('hussainbinzayed', 'Hussain Bin Zayed', 'd3d39fbf-a08b-48af-817b-b2d6e8db5b80', 255922, 700000, { posts: 1, lift_pct: 241, verdict: 'rebook', where: 'their_feed' }),
      C('twins.dubai', 'Mohamed Nabil', 'd810f2e4-1b8b-4e08-af08-6989d60d08dd', 1527586, 700000, { posts: 1, lift_pct: 55, verdict: 'rebook', where: 'their_feed' }),
      C('cuptaleswithsafia', 'Safia and Faiz', 'efe5af43-c3cf-4492-8d6b-63bb3244a217', 374230, 420000, { posts: 2, lift_pct: -38, verdict: 'drop', where: 'your_feed' }),
      { username: 'dinewithmira', full_name: null, avatar: null, followers: 18400, imd_id: null, bookable: false, from_cents: null, posts: 1, lift_pct: -61, verdict: 'drop', where: 'their_feed' },
    ],
  },
  love: {
    state: 'ready', total: 16, seen_n: 203,
    items: [
      C('firaskazma', 'Firas Kazma', '0cd87f6f-7678-486e-80d2-3ffcae80debf', 1316276, 2590000, { signals: ['collab', 'commented', 'tagged'] }),
      C('cuptaleswithsafia', 'Safia and Faiz', 'efe5af43-c3cf-4492-8d6b-63bb3244a217', 374230, 420000, { signals: ['mentioned', 'tagged'], past_collab: true }),
      C('hussainbinzayed', 'Hussain Bin Zayed', 'd3d39fbf-a08b-48af-817b-b2d6e8db5b80', 255922, 700000, { signals: ['tagged'], past_collab: true }),
      C('twins.dubai', 'Mohamed Nabil', 'd810f2e4-1b8b-4e08-af08-6989d60d08dd', 1527586, 700000, { signals: ['commented'] }),
    ],
  },
  earned: { state: 'ready', total_cents: 1375000, posts: 3, priced_exact: 2, priced_by_band: 1, unpriced: 37 },
  moves: [
    { key: 'rebook', module: 'match', cta: 'Rebook them', title: 'Rebook 2 creators who beat your average', line: 'Their posts with you did better than your own.', params: { handles: ['hussainbinzayed', 'twins.dubai'] } },
    { key: 'plan_format', module: 'planner', cta: 'Plan this', title: 'Post more reels, around lunch', line: 'Reels beat the category average by 18%. You use them in 48% of posts.', params: { focus: 'Reels, 12:00 to 15:00', winner: 'Reels' } },
    { key: 'brief_hooks', module: 'briefs', cta: 'Brief this', title: 'Brief creators on the hooks that win', line: 'The top post in your category did 12.5x its account average.', params: { hooks: ['Even villains have good taste. And even better taste in deals', 'Solo Date Series, Part 2'] } },
  ],
}

export function fixtureAudit(state: string | null): Audit {
  const a: Audit = JSON.parse(JSON.stringify(FX_AUDIT))
  switch (state) {
    case 'audit_pending': return { state: 'pending' }
    case 'audit_missing': return { state: 'missing', handle: 'pizzahutuae' }
    case 'audit_prices_hidden':
      for (const x of [...a.collabs!.items, ...a.love!.items]) x.from_cents = null
      return { ...a, prices_hidden: true, earned: { state: 'hidden', posts: 3 } }
    case 'audit_no_peers':
      return {
        ...a, basis: { ...a.basis!, category: 'automotive', peers_n: 1, peers: PEERS.slice(0, 1) },
        ugc: { state: 'no_peers', brand_pct: 15, brand_known: 53, brand_posts: 58, peers_n: 1 },
        wins: { state: 'no_peers', peers_n: 1, hooks: a.wins!.hooks },
        moves: a.moves!.filter((m) => m.module !== 'planner'),
      }
    case 'audit_thin':
      return { ...a, collabs: { state: 'none', baseline_er_pct: 0.13, items: [], rebook_n: 0, drop_n: 0 },
        love: { state: 'none', items: [], total: 0, seen_n: 12 }, earned: { state: 'none', posts: 0, total_cents: 0 },
        moves: a.moves!.filter((m) => m.key !== 'rebook') }
    default: return a
  }
}

export const ssAudit = {
  get: async (reviewState?: string | null): Promise<Audit> => {
    if (reviewState || fixturesOn()) return fixtureAudit(reviewState ?? null)
    return (await ssRaw('/ss/account/audit')) as Audit
  },
}

/** Where each move opens. Handles and focus travel as query params. */
export function moveHref(m: AuditMove): string {
  const p = new URLSearchParams({ from: 'audit' })
  const h = m.params.handles
  if (Array.isArray(h) && h.length) p.set('handles', h.join(','))
  const ids = m.params.ids
  if (Array.isArray(ids) && ids.length) p.set('ids', ids.join(','))
  if (typeof m.params.focus === 'string') p.set('focus', m.params.focus)
  if (typeof m.params.goal === 'string') p.set('goal', m.params.goal)
  const hk = m.params.hooks
  if (Array.isArray(hk) && hk.length) p.set('hooks', hk.map(String).join('|'))
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/ss-preview')) {
    p.set('view', m.module === 'planner' ? 'calendarnew' : m.module)
    return `/ss-preview?${p.toString()}`
  }
  if (m.module === 'planner') return `/planner/new?${p.toString()}`
  return `/${m.module}?${p.toString()}`
}
