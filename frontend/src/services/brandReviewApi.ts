/**
 * The brand's review queue over every kind of campaign, and briefs from their own account.
 * The queue is read from one endpoint; each decision goes to the endpoint its record already has.
 */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'

const BASE = API_CONFIG.BASE_URL

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetchWithAuth(`${BASE}${path}`, init)
  const body = await res.json().catch(() => ({}))
  if (!res.ok || body?.success === false) throw new Error(body?.detail || body?.message || `That did not work (${res.status}).`)
  return body?.data as T
}
const send = <T>(method: string, path: string, body?: unknown) =>
  call<T>(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) })

export type ReviewView = 'to_review' | 'changes' | 'approved'
/** managed: content delivery. app: App Campaign deliverable. ugc: UGC video. */
export type PieceKind = 'managed' | 'app' | 'ugc'

export interface QueueItem {
  kind: PieceKind
  id: string
  campaign_id: string
  campaign_name: string
  campaign_type: string | null
  shape: 'draft' | 'story' | 'ugc'
  title: string | null
  creator: string | null
  creator_ref: string | null
  platform?: string | null
  media_type: string | null
  media_url: string | null
  poster_url: string | null
  version_no: number | null
  edits_left: number | null
  status: string
  sent_at: string | null
  review_by: string | null
}
export interface ReviewQueue { view: ReviewView; counts: Record<ReviewView, number>; items: QueueItem[] }

export type BriefState = 'draft' | 'sent' | 'received' | 'proposal_on_the_way' | 'proposal_sent' | 'withdrawn'
export interface MyBrief {
  token: string
  state: BriefState
  name: string | null
  created_at: string | null
  updated_at: string | null
  sent_at: string | null
  sourcing_at: string | null
}

export const pieceKey = (p: Pick<QueueItem, 'kind' | 'id'>) => `${p.kind}:${p.id}`

export const brandReviewApi = {
  queue: (view: ReviewView) => call<ReviewQueue>(`/api/v1/brand/review/queue?view=${view}`),

  approve: (p: QueueItem) => {
    if (p.kind === 'managed') return send('POST', `/api/v1/campaigns/${p.campaign_id}/content/approve`, { item_ids: [p.id] })
    if (p.kind === 'app') return send('POST', `/api/v1/campaigns/${p.campaign_id}/deliverables/${p.id}/approve-content`)
    return send('PUT', `/api/v1/campaigns/${p.campaign_id}/ugc/videos/${p.id}/review`, { status: 'approved' })
  },

  requestChanges: (p: QueueItem, note: string) => {
    if (p.kind === 'managed') return send('POST', `/api/v1/campaigns/${p.campaign_id}/content/request-changes`, { item_ids: [p.id], note })
    if (p.kind === 'app') return send('POST', `/api/v1/campaigns/${p.campaign_id}/deliverables/${p.id}/request-edit`, { note })
    return send('PUT', `/api/v1/campaigns/${p.campaign_id}/ugc/videos/${p.id}/review`, { status: 'revision_requested', feedback: note })
  },

  talk: (p: QueueItem, note: string) =>
    send('POST', '/api/v1/brand/review/talk', {
      kind: p.kind, item_id: p.id, campaign_id: p.campaign_id, title: p.title, creator: p.creator, note,
    }),

  playback: (p: QueueItem) =>
    call<{ hls: string | null; mp4: string | null; preview: string | null; poster: string | null }>(
      `/api/v1/campaigns/${p.campaign_id}/content/${p.id}/playback`),

  briefs: () => call<{ enabled: boolean; briefs: MyBrief[] }>('/api/v1/brand/briefs'),
  newBrief: () => send<{ token: string }>('POST', '/api/v1/brand/briefs'),
}
