/**
 * Creator Match depth (contract v2): the brief and its filters, the ranking job (creators revealed
 * as they rank), compare, saved searches, and the creator deep dive. Sell prices only.
 */
import { ssRaw } from './ssApi'
import type { Coverage, Kpi, Post, PostType, Range, Window } from './ssDepth'
import type { PriceBand } from './ssCompetitors'

export type Goal = 'awareness' | 'launch' | 'sales' | 'content' | 'footfall' | 'engagement'
export type Budget = 'under_5k' | '5k_20k' | '20k_50k' | '50k_plus'
export type FollowerBand = 'nano' | 'micro' | 'mid' | 'macro'
export type PriceBandKey = 'under_2500' | '2500_8000' | '8000_20000' | '20000_plus'
export interface Brief {
  goal: Goal; budget_band: Budget; location?: string | null; niche?: string | null
  from_mentions?: boolean; from_competitor?: string | null
  follower_band?: FollowerBand | null; er_min?: number | null; language?: string | null; gender?: string | null
  price_band?: PriceBandKey | null; worked_with_rivals?: boolean | null; posted_about_you?: boolean | null
}
export interface MatchItem {
  pid?: string; profile_id: string | null; imd_id?: string; username: string; full_name: string | null; avatar: string | null
  followers: number | null; er_pct: number | null; avg_views: number | null; location: string | null; gender: string | null
  languages: string[]; categories: string[]; score: number; brand_fit_pct: number
  audience_match_pct: number | null; audience_match_reason: string | null; sentiment: number | null
  worked_with_rivals: string[]; posted_about_you: boolean; reasons: string[]
  price: (Partial<PriceBand> & { from_cents: number; label: string; deliverable: string }) | null; price_on_request: boolean
  past_collabs?: { username: string; logo: string | null }[]
}
export interface MatchJobResult { search_id: string; count: number; scanned: number }
export interface SavedSearch { id: string; name?: string | null; query: Partial<Brief>; results_count: number; created_at: string }
export interface Compare {
  creators: { profile_id: string; username: string; full_name: string | null; avatar: string | null; followers: number | null; er_pct: number | null
    avg_views: number | null; avg_likes: number | null; avg_comments: number | null; posts_per_week: number | null; location: string | null
    gender: string | null; languages: string[]; categories: string[]; sentiment: number | null; price: PriceBand | null; prices: Record<string, string> | null }[]
  rows: { metric: string; label: string; values: Record<string, number | string | null | { username: string; logo: string | null }[]>; best: string | null }[]
}
export interface CreatorDeep {
  window: Window; coverage: Coverage
  profile: { username: string; full_name: string | null; avatar: string | null; followers: number | null; posts_count?: number | null; verified?: boolean; bio?: string | null }
  kpis: Kpi[]; audience: Record<string, unknown> | null; audience_reason: string | null
  posts: Post[]; formats: { type: PostType; n: number; share: number; avg_er: number | null; avg_views: number | null }[]
  themes: { theme: string; n: number; avg_er: number | null; avg_views: number | null }[]
  brands: { username: string; name: string | null; logo: string | null; posts: number | null; first_at: string | null; last_at: string | null; signals: string[] }[]
  sentiment: { pos: number; neu: number; neg: number; n: number; score: number } | null
  price: PriceBand | null; price_by_deliverable: Record<string, { cents: number; label: string }> | null; price_on_request: boolean
  in_our_db: boolean; profile_id: string | null; reasons: string[]
}

const json = (method: string, body?: unknown) => ({ method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
export const matchApi = {
  start: (b: Brief) => ssRaw('/ss/match/search', json('POST', b)) as Promise<{ job_id: string; cost: number }>,
  searches: () => ssRaw('/ss/match/searches') as Promise<{ items: SavedSearch[] }>,
  search: (id: string) => ssRaw(`/ss/match/searches/${id}`) as Promise<{ search_id: string; items: MatchItem[] }>,
  name: (id: string, name: string) => ssRaw(`/ss/match/searches/${id}/name`, json('POST', { name })),
  csvPath: (id: string) => `/ss/match/searches/${id}/results.csv`,
  compare: (ids: string[]) => ssRaw(`/ss/match/compare?ids=${encodeURIComponent(ids.join(','))}`) as Promise<Compare>,
  creator: (handle: string, range: Range) => ssRaw(`/ss/match/creator/${encodeURIComponent(handle)}?range=${range}`) as Promise<CreatorDeep>,
}
export const creatorHref = (handle: string) => `/match/creator/${encodeURIComponent(handle)}`
export const GOAL_LABEL: Record<Goal, string> = { awareness: 'Awareness', launch: 'A launch', sales: 'Sales', content: 'Content for our page', footfall: 'Footfall', engagement: 'Engagement' }
export const BUDGET_LABEL: Record<Budget, string> = { under_5k: 'Under ⃃5K', '5k_20k': '⃃5K to ⃃20K', '20k_50k': '⃃20K to ⃃50K', '50k_plus': 'Over ⃃50K' }
export const BAND_LABEL: Record<FollowerBand, string> = { nano: 'Under 10K', micro: '10K to 100K', mid: '100K to 500K', macro: 'Over 500K' }
export const PRICE_LABEL: Record<PriceBandKey, string> = { under_2500: 'Under ⃃2,500', '2500_8000': '⃃2,500 to ⃃8,000', '8000_20000': '⃃8,000 to ⃃20,000', '20000_plus': 'Over ⃃20,000' }
