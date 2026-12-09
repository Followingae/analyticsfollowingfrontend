import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'

const ADMIN = `${API_CONFIG.BASE_URL}/api/v1/admin`

export const STORY_METRICS = [
  { key: 'views', label: 'Views' },
  { key: 'reach', label: 'Accounts reached' },
  { key: 'replies', label: 'Replies' },
  { key: 'shares', label: 'Shares' },
  { key: 'link_clicks', label: 'Link clicks' },
  { key: 'sticker_taps', label: 'Sticker taps' },
  { key: 'profile_visits', label: 'Profile visits' },
] as const
export type StoryMetricKey = typeof STORY_METRICS[number]['key']

export interface StoryFile { url: string; key?: string; kind?: 'image' | 'video'; item_id?: string; name?: string; source?: string }
export interface StoryPlay { hls?: string | null; mp4?: string | null }

export interface CampaignStory {
  id: string
  username: string
  full_name: string | null
  followers: number | null
  avatar: string | null
  posted_on: string | null
  frames: StoryFile[]
  insights: StoryFile[]
  metrics: Partial<Record<StoryMetricKey, number>>
  note: string | null
  released: boolean
  /** Measured on the creator's own public posts. */
  analytics?: {
    engagement_rate: number | null
    median_views: number | null
    median_likes: number | null
    median_comments: number | null
    posts_per_week: number | null
    category: string | null
    language: string | null
    standing: string | null
  } | null
  /** ESTIMATED story views, always labelled as such. */
  estimate?: {
    views_per_story: number
    views_per_story_low: number
    views_per_story_high: number
    frames_counted: number
    total_views: number | null
  } | null
}

export type StoryTotals = {
  creators: number
  frames: number
  combined_followers: number | null
  avg_engagement_rate?: number | null
  avg_engagement_rate_from?: number
  typical_reel_views?: number | null
  typical_reel_views_from?: number
  est_reach?: number | null
  est_reach_low?: number | null
  est_reach_high?: number | null
  est_total_views?: number | null
  estimate_method?: string
} & Partial<Record<StoryMetricKey, number | null>> & Partial<Record<`${StoryMetricKey}_from`, number>>

async function call<T>(url: string, init: RequestInit = {}): Promise<T> {
  const isForm = init.body instanceof FormData
  const res = await fetchWithAuth(url, {
    ...init,
    headers: { ...(!isForm && init.body ? { 'Content-Type': 'application/json' } : {}), ...(init.headers || {}) },
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof body?.detail === 'string' ? body.detail : `Request failed (${res.status})`)
  return (body?.data ?? body) as T
}

export const campaignStoriesApi = {
  list: (campaignId: string) =>
    call<{ stories: CampaignStory[]; totals: StoryTotals }>(`${ADMIN}/campaigns/${campaignId}/stories`),
  add: (campaignId: string, usernames: string[]) =>
    call<{ added: number; already_here: number }>(`${ADMIN}/campaigns/${campaignId}/stories`, {
      method: 'POST', body: JSON.stringify({ usernames }),
    }),
  edit: (id: string, body: { posted_on?: string | null; note?: string | null; released?: boolean;
                             metrics?: Partial<Record<StoryMetricKey, number | null>> }) =>
    call(`${ADMIN}/campaign-stories/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  upload: (id: string, kind: 'frames' | 'insights', files: File[]) => {
    const fd = new FormData()
    fd.append('kind', kind)
    files.forEach((f) => fd.append('files', f))
    return call<{ added: number }>(`${ADMIN}/campaign-stories/${id}/media`, { method: 'POST', body: fd })
  },
  removeFile: (id: string, kind: 'frames' | 'insights', url: string) =>
    call(`${ADMIN}/campaign-stories/${id}/media`, { method: 'DELETE', body: JSON.stringify({ kind, url }) }),
  remove: (id: string) => call(`${ADMIN}/campaign-stories/${id}`, { method: 'DELETE' }),
  share: (campaignId: string) =>
    call<{ token: string; created: boolean }>(`${ADMIN}/report-campaigns/${campaignId}/share`, { method: 'POST' }),
}
