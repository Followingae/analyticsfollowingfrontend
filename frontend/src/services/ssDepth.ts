/**
 * Self-serve contract v2 (DEPTH_SPEC.md, agreed with ss-backend 11 Dec 2026): the depth reads,
 * deep dives, jobs and the selection tray. Shapes are the server's, used as they come (no
 * adapter layer): additive to v1, every read takes ?range and returns window + coverage.
 */
import { ssRaw } from './ssApi'

export type Range = '7d' | '30d' | '90d' | '12m'
export const RANGES: Range[] = ['7d', '30d', '90d', '12m']

export interface Window { from: string; to: string; prev_from: string; prev_to: string }
export interface Coverage { from: string; to: string; posts: number }
export interface Point { d: string; v: number }

export type KpiUnit = 'count' | 'pct' | 'aed_cents' | 'per_week' | 'score'
export interface Kpi {
  key: string; label: string; value: number | null; prev: number | null; delta_pct: number | null; unit: KpiUnit
  spark: Point[]; percentile: number | null; peer_n?: number; reason?: string | null
}
export interface OAuthTile { key: string; label: string; oauth_only: true }

export type PostType = 'reel' | 'carousel' | 'post'
export interface Sentiment { pos: number; neu: number; neg: number; score: number }
export interface Post {
  shortcode: string; url: string; thumb: string; thumb_w?: number; thumb_h?: number; type: PostType; posted_at: string
  likes: number; comments: number; views: number | null; er_pct: number; sentiment: Sentiment | null; likes_hidden?: boolean; theme_detail?: string | null
  theme: string; language: 'en' | 'ar' | 'mixed' | 'other'; collab: boolean; collab_with: string[]
  hashtags: string[]; caption: string; is_outlier?: boolean
}

export interface Driver { key: string; label: string; lift_pct: number; n_with: number; n_without: number; shortcodes: string[]; small_sample?: boolean; basis?: string }
export interface AccountOverview {
  window: Window; coverage: Coverage
  kpis: Kpi[]; oauth: OAuthTile[]
  follower_history: { points: Point[]; tracking_since: string | null; points_needed_for_line?: number }
  drivers: Driver[]
  sync: { state: 'idle' | 'reading' | 'ready' | 'failed'; last_report_at: string | null; next_refresh_at: string | null; job_id?: string | null; posts_read?: number; posts_target?: number }
}
export interface AccountPosts {
  window: Window; coverage: Coverage
  items: Post[]; total: number; facets: { types: string[]; themes: string[]; languages: string[] }
  scatter: { shortcode: string; hour: number; weekday: number; er_pct: number; views: number; outlier: boolean; label?: string | null }[]
  formats: { type: PostType; n: number; avg_er: number; avg_views: number | null }[]
  themes: { theme: string; n: number; avg_er: number }[]
  top10: Post[]; bottom10: Post[]
}
export interface PostDetail {
  post: Post; rank: { of: number; position: number }; vs_avg: { er_pct: number; views: number | null; likes: number }
  comments: { username: string; text: string; sentiment: 'pos' | 'neu' | 'neg'; language: string }[]
  comment_split: { pos: number; neu: number; neg: number }; why: string; similar: Post[]
  prev: string | null; next: string | null
}
export interface AccountTiming {
  window: Window; coverage: Coverage
  heatmap: (number | null)[][]; counts: number[][]
  best_slots: { weekday: number; hour: number; avg_er: number; n: number }[]
  cadence: { week: string; posts: number; avg_er: number | null }[]
  gap_days: { from: string; to: string; days: number }[]
}
export interface AccountAudience {
  window: Window; coverage: Coverage
  comment_languages: { lang: string; share: number }[]
  sentiment_over_time: { week: string; pos: number; neu: number; neg: number }[]
  top_commenters: { username: string; comments: number }[]
  tagged_creators: { username: string; avatar: string | null; followers: number; posts: number; in_our_db: boolean }[]
  hashtags: { tag: string; posts: number; avg_er: number; avg_views: number | null }[]
  oauth: OAuthTile[]
}
export interface AccountBenchmarks {
  window: Window; coverage: Coverage
  gauges: { key: 'er' | 'growth' | 'views' | 'cadence'; label?: string; value: number | null; percentile: number | null; peer_median: number | null; reason?: string | null; rank_line?: string | null }[]
  peers: { username: string; full_name: string; logo: string | null; followers: number; er_pct: number; growth_pct: number | null; posts_per_week: number; is_you?: boolean }[]
  rank_line: string
  peer_basis: { category: string; country: string; size_band: string; n: number }
}

export type JobState = 'queued' | 'running' | 'done' | 'failed' | 'cancelled'
export interface Job<P = unknown, R = unknown> {
  id: string; kind: string; status: JobState; progress: number
  steps: { key: string; label: string; state: 'todo' | 'active' | 'done' | 'failed'; detail?: string | null }[]
  partial: P[]; result: R | null; error: string | null; credits_charged: number
}

const qs = (o: Record<string, string | number | boolean | null | undefined>) => {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '') q.set(k, String(v))
  const s = q.toString()
  return s ? `?${s}` : ''
}

export interface PostQuery { range: Range; type?: string; theme?: string; language?: string; collab?: string; sentiment?: string; sort?: string; dir?: 'asc' | 'desc'; page?: number; page_size?: number }

export const depthApi = {
  account: {
    overview: (range: Range) => ssRaw(`/ss/account/overview${qs({ range })}`) as Promise<AccountOverview>,
    posts: (p: PostQuery) => ssRaw(`/ss/account/posts${qs({ ...p })}`) as Promise<AccountPosts>,
    post: (shortcode: string) => ssRaw(`/ss/account/posts/${encodeURIComponent(shortcode)}`) as Promise<PostDetail>,
    timing: (range: Range) => ssRaw(`/ss/account/timing${qs({ range })}`) as Promise<AccountTiming>,
    audience: (range: Range) => ssRaw(`/ss/account/audience${qs({ range })}`) as Promise<AccountAudience>,
    benchmarks: (range: Range) => ssRaw(`/ss/account/benchmarks${qs({ range })}`) as Promise<AccountBenchmarks>,
    refresh: () => ssRaw('/ss/account/refresh', { method: 'POST' }) as Promise<{ job_id: string }>,
    csvPath: (p: PostQuery) => `/ss/account/posts.csv${qs({ ...p })}`,
  },
  jobs: {
    get: <P, R>(id: string) => ssRaw(`/ss/jobs/${id}`) as Promise<Job<P, R>>,
    cancel: (id: string) => ssRaw(`/ss/jobs/${id}/cancel`, { method: 'POST' }),
  },
}

/** Poll a job every 1.5 s until it ends; `onTick` sees each state (steps, partial). */
export async function followJob<P, R>(id: string, onTick: (j: Job<P, R>) => void, signal?: AbortSignal): Promise<Job<P, R>> {
  for (;;) {
    if (signal?.aborted) throw new Error('cancelled')
    const j = await depthApi.jobs.get<P, R>(id)
    onTick(j)
    if (j.status === 'done' || j.status === 'failed' || j.status === 'cancelled') return j
    await new Promise((r) => setTimeout(r, 1500))
  }
}
