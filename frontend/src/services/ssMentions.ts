/**
 * Free mentions depth (contract v2): overview (KPIs, timeline by format, creator leaderboard),
 * the wall with filters, reuse rights, and one mention in full.
 */
import { ssRaw } from './ssApi'
import type { Kpi, Range, Window } from './ssDepth'

export type MentionType = 'reel' | 'post' | 'carousel' | 'story'
export type Rights = 'not_asked' | 'asked' | 'approved'
export const RIGHTS_LABEL: Record<Rights, string> = { not_asked: 'Not asked', asked: 'Asked', approved: 'Approved' }
export interface MentionV2 {
  id: string; profile_id: string | null; username: string; full_name: string | null; avatar: string | null; followers: number | null
  size: 'nano' | 'micro' | 'mid' | 'macro' | null; shortcode: string; url: string; type: MentionType; posted_at: string; caption: string
  likes: number | null; comments: number | null; views: number | null; er_pct: number | null; media: string | null
  est_value_cents: number | null; est_value_label: string | null; status: string; rights: Rights; featured: boolean
  sentiment: { pos: number; neu: number; neg: number; score: number } | null; in_our_db: boolean; prev_id?: string | null; next_id?: string | null
  source?: 'tagged' | 'caption' | 'hashtag'; ai_check?: { confidence?: number; seen?: string; reason?: string } | null
}
export interface LeaderRow {
  username: string; full_name: string | null; avatar: string | null; followers: number | null; mentions: number; views: number | null
  er_pct: number | null; last_at: string; in_our_db: boolean; invited: boolean; profile_id: string | null; est_value_cents: number
}
export interface MentionsOverview {
  window: Window; coverage: { from: string | null; to: string | null; mentions: number }
  kpis: Kpi[]; timeline: { d: string; reel: number; post: number; carousel: number; story: number }[]; leaderboard: LeaderRow[]
}
export interface WallFilter { type?: string; sentiment?: string; size?: string; creator?: string; rights?: string; source?: string; page?: number; page_size?: number }
export interface MentionDetail {
  mention: MentionV2; metrics: { likes: number | null; comments: number | null; views: number | null; er_pct: number | null }
  metrics_over_time: { d: string; likes: number; views: number | null }[] | null; metrics_over_time_reason: string | null
  comments: { username: string | null; text: string; sentiment: 'pos' | 'neu' | 'neg' | null }[]
  comment_split: { pos: number; neu: number; neg: number; score?: number } | null; why: string | null
  creator: { username: string; full_name: string | null; avatar: string | null; followers: number | null; in_our_db: boolean; profile_id: string | null; mentions: number; analysed: boolean } | null
  rights: Rights; prev: string | null; next: string | null
}

const qs = (o: Record<string, unknown>) => { const q = new URLSearchParams(); for (const [k, v] of Object.entries(o)) if (v != null && v !== '') q.set(k, String(v)); return q.toString() }
export const mentionsApi = {
  overview: (range: Range) => ssRaw(`/ss/mentions/overview?range=${range}`) as Promise<MentionsOverview>,
  wall: (range: Range, f: WallFilter) => ssRaw(`/ss/mentions/wall?${qs({ range, ...f })}`) as Promise<{ window: Window; total: number; items: MentionV2[] }>,
  rights: () => ssRaw('/ss/mentions/rights') as Promise<Record<Rights, MentionV2[]>>,
  setRights: (id: string, status: Rights) => ssRaw(`/ss/mentions/${id}/rights`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }) as Promise<{ id: string; rights: Rights }>,
  detail: (id: string) => ssRaw(`/ss/mentions/${id}`) as Promise<MentionDetail>,
  hashtags: () => ssRaw('/ss/mentions/hashtags') as Promise<{ hashtags: string[]; rejected: number }>,
  setHashtags: (hashtags: string[]) => ssRaw('/ss/mentions/hashtags', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hashtags }) }) as Promise<{ hashtags: string[]; rejected: number }>,
  csvPath: (range: Range, f: WallFilter) => `/ss/mentions.csv?${qs({ range, ...f })}`,
}
export const mentionHref = (id: string) => `/mentions/${encodeURIComponent(id)}`
