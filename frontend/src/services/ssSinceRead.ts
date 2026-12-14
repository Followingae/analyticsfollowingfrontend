/**
 * What the latest refresh delivered, diffed against the read before it (stored snapshots only).
 * Competitors 100 credits per brand a month (250 weekly, 600 daily); Mentions 150, 400, 1,000.
 */
import { fixturesOn, ssRaw } from './ssApi'

export interface SinceCreator { username: string; profile_id: string | null; full_name?: string | null; followers: number | null; avatar_url: string | null; in_our_network: boolean; mention_id?: string }
export interface RivalSince {
  username: string; logo_url: string | null; read_at: string | null; first_read: boolean; er_pct: number | null; followers: number | null
  since?: string | null; new_creators?: SinceCreator[]; new_creators_count?: number; new_posts?: number; er_change?: number | null
  followers_change?: number | null; your_move?: { kind: 'book' | 'pricing'; creator: SinceCreator; line: string } | null
}
export interface CompetitorsSince { first_read: boolean; read_at: string | null; since: string | null; rivals: RivalSince[]; alerts: { rival: string; kind: string; size: number; line: string }[] }
export interface MentionsSince {
  first_read: boolean; read_at: string | null; since: string | null; total: number; creators_total: number
  new_posts?: number; new_value_cents?: number; new_creators?: SinceCreator[]; new_creators_count?: number
  sentiment?: { now: number | null; before: number | null }
  top_post?: { id: string; username: string; url: string; type: string; media: string | null; views: number | null; likes: number | null } | null
}

export const PRICES = {
  competitors: { monthly: 100, weekly: 250, daily: 600, unit: 'per brand' },
  mentions: { monthly: 150, weekly: 400, daily: 1000, unit: '' },
} as const

const av = (i: number) => `https://i.pravatar.cc/160?img=${i}`
const cr = (u: string, f: number, i: number, net: boolean): SinceCreator => ({ username: u, profile_id: 'p-' + u, followers: f, avatar_url: av(i), in_our_network: net })
const FX_COMP: CompetitorsSince = {
  first_read: false, read_at: '2026-12-11T09:00:00Z', since: '2026-11-11T09:00:00Z',
  rivals: [
    { username: 'dominos.uae.demo', logo_url: null, read_at: '2026-12-11T09:00:00Z', first_read: false, er_pct: 2.6, followers: 415200, since: '2026-11-11T09:00:00Z',
      new_creators: [cr('cheeseful.layla', 48200, 47, true), cr('dxb.bites', 31500, 12, true), cr('hungry.hamdan', 22100, 33, false)], new_creators_count: 3, new_posts: 7, er_change: 0.3, followers_change: 3200,
      your_move: { kind: 'book', creator: cr('cheeseful.layla', 48200, 47, true), line: 'Book @cheeseful.layla' } },
    { username: 'papajohns.uae.demo', logo_url: null, read_at: '2026-12-11T09:00:00Z', first_read: false, er_pct: 1.4, followers: 168900, since: '2026-11-11T09:00:00Z',
      new_creators: [cr('riyadh.plates', 188000, 5, false)], new_creators_count: 1, new_posts: 2, er_change: -0.2, followers_change: 900,
      your_move: { kind: 'pricing', creator: cr('riyadh.plates', 188000, 5, false), line: 'Price a creator like @riyadh.plates' } },
    { username: 'shakeshack.demo', logo_url: null, read_at: '2026-12-11T09:00:00Z', first_read: false, er_pct: 2.6, followers: 96400, since: '2026-11-11T09:00:00Z',
      new_creators: [], new_creators_count: 0, new_posts: 0, er_change: 0, followers_change: 400, your_move: null },
  ],
  alerts: [
    { rival: 'dominos.uae.demo', kind: 'creators', size: 30, line: 'dominos.uae.demo brought in 3 new creators' },
    { rival: 'dominos.uae.demo', kind: 'posts', size: 28, line: '7 new creator posts for dominos.uae.demo' },
    { rival: 'papajohns.uae.demo', kind: 'creators', size: 10, line: 'papajohns.uae.demo brought in 1 new creator' },
  ],
}
const FX_MEN: MentionsSince = {
  first_read: false, read_at: '2026-12-11T09:00:00Z', since: '2026-12-04T09:00:00Z', total: 64, creators_total: 21,
  new_posts: 6, new_value_cents: 1840000, new_creators_count: 3,
  new_creators: [cr('lulu.eats', 38400, 44, true), cr('samir.r', 12800, 15, false), cr('fatima.home', 9100, 32, false)],
  sentiment: { now: 62, before: 48 },
  top_post: { id: 'mx-1', username: 'lulu.eats', url: 'https://www.instagram.com/p/fx1/', type: 'reel', media: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=640&q=70', views: 84200, likes: 5100 },
}

export const sinceApi = {
  competitors: (): Promise<CompetitorsSince> => fixturesOn() ? Promise.resolve(FX_COMP) : ssRaw('/ss/competitors/since'),
  mentions: (): Promise<MentionsSince> => fixturesOn() ? Promise.resolve(FX_MEN) : ssRaw('/ss/mentions/since'),
  /** One pricing request for one creator (Book and Get pricing both start here; our team confirms). */
  price: (c: SinceCreator, why: string) => fixturesOn() ? Promise.resolve({ id: 'pr-since' }) : ssRaw('/ss/pricing-requests', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: [{ profile_id: c.profile_id, deliverables: { reel: 1, story: 3 }, notes: why }], note: why }),
  }),
}
