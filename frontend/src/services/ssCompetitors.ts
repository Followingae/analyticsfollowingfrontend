/**
 * Competitors depth (contract v2): the overview's tabs and the per-rival deep dive. Shapes are the
 * server's. Prices are sell-price bands only, or "on request".
 */
import { ssRaw } from './ssApi'
import type { Coverage, Kpi, Post, PostType, Range, Window } from './ssDepth'

export interface Brand { username: string; full_name: string | null; logo: string | null; followers: number | null; is_you: boolean; alert: boolean; prev_id: string | null; next_id: string | null }
export interface CompareRow { metric: string; label: string; values: Record<string, number | null>; best: string | null }
export interface FeedItem { at: string; handle: string; kind: 'new_creators' | 'cadence' | 'viral_post' | 'format' | 'campaign'; value: number; text: string; creators?: string[]; shortcode?: string }
export interface CompetitorsExt {
  window: Window; brands: Brand[]
  sov_series: ({ d: string } & Record<string, number | string>)[]
  sov_now: { username: string; logo: string | null; is_you: boolean; share_pct: number | null; creator_posts: number; views: number | null; tagged_read?: number; at_least?: boolean; note?: string | null }[]
  compare: { rows: CompareRow[] }; feed: FeedItem[]
}
export interface Overlap {
  window: Window; handles: string[]; matrix: number[][]
  creators: { username: string; rivals: string[]; avatar: string | null; followers: number | null; in_our_db: boolean; profile_id: string | null }[]
}
export interface PriceBand { band: string; band_label: string; from_cents: number; from_label: string }
export interface RivalCreator {
  username: string; full_name: string | null; avatar: string | null; followers: number | null; posts_for_them: number
  first_at: string; last_at: string; rehire: boolean; paid_guess: 'paid' | 'organic'; views: number | null
  price: PriceBand | null; price_on_request: boolean; in_our_db: boolean; profile_id: string | null; timeline: string[]
}
export interface Campaign { id: string; from: string; to: string; creators: string[]; posts: number; views: number | null; paid_posts: number; hashtags: string[]; shortcodes: string[] }
export interface H2H { metric: string; label: string; them: number | null; you: number | null; delta_pct: number | null }
export interface FormatRow { type: PostType; n: number; share: number; avg_er: number | null; avg_views: number | null }
export interface CompetitorDeep {
  window: Window; coverage: Coverage
  profile: { username: string; full_name: string | null; avatar: string | null; followers: number | null; posts_count?: number | null; verified?: boolean }
  alert: boolean; nav: { prev: string | null; next: string | null }
  header: { kpis: Kpi[]; vs_you: H2H[] }
  content: { posts: Post[]; formats: FormatRow[]; themes: { theme: string; n: number; avg_er: number | null; avg_views: number | null }[]; best: Post[]; worst: Post[]; rank_basis?: 'engagement_rate' | 'views'; likes_hidden_share?: number
             heatmap: (number | null)[][]; counts: number[][]; best_slots: { weekday: number; hour: number; avg_er: number; n: number }[] }
  creators: RivalCreator[]; campaigns: Campaign[]
  timing: { theirs: (number | null)[][]; yours: (number | null)[][] | null; days: string[] }
  h2h: H2H[]; top_posts: { theirs: Post[]; yours: Post[] }
}

export const compApi = {
  ext: (range: Range) => ssRaw(`/ss/competitors?range=${range}`) as Promise<CompetitorsExt>,
  overlap: (range: Range) => ssRaw(`/ss/competitors/overlap?range=${range}`) as Promise<Overlap>,
  deep: (handle: string, range: Range) => ssRaw(`/ss/competitors/${encodeURIComponent(handle)}?range=${range}`) as Promise<CompetitorDeep>,
  alert: (handle: string, on: boolean) => ssRaw(`/ss/competitors/${encodeURIComponent(handle)}/alert`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ on }) }) as Promise<{ username: string; alert: boolean }>,
  postsCsv: (handle: string, range: Range) => `/ss/competitors/${encodeURIComponent(handle)}/posts.csv?range=${range}`,
  creatorsCsv: (handle: string, range: Range) => `/ss/competitors/${encodeURIComponent(handle)}/creators.csv?range=${range}`,
}

export const compHref = (handle: string) => `/competitors/${encodeURIComponent(handle)}`
