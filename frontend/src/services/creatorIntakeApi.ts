/**
 * Creator intake — the waiting room.
 *
 * Anyone on the team can add a creator the moment they find one; only a superadmin can
 * attach a sell price and release them into the master database. Mirrors the intake
 * endpoints in app/api/admin/influencer_database_routes.py.
 */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'
import type { CreatorGroupsData } from '@/components/superadmin/influencer-database/CreatorGroups'

const BASE = `${API_CONFIG.BASE_URL}/api/v1/admin`

async function call(url: string, options: RequestInit = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const res = await fetchWithAuth(url, {
    ...options,
    headers: {
      ...(['POST', 'PUT', 'PATCH'].includes(method) ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || `API error: ${res.status}`)
  }
  return res.json()
}

export interface PendingCreator {
  /** A barter creator: normally has no price and needs none (the Barter tab). */
  barter?: boolean
  id: string
  username: string
  full_name: string | null
  followers_count: number | null
  engagement_rate: number | null
  categories: string[] | null
  country: string | null
  tier: string | null
  status: string
  submitted_note: string | null
  submitted_at: string | null
  submitted_by_email: string | null
  analytics_status: string | null
  /** Already held for most of them from the import; served from our CDN, never hotlinked. */
  profile_image_url?: string | null
  cost_reel_aed_cents: number | null
  cost_post_aed_cents: number | null
  cost_story_aed_cents: number | null
  cost_carousel_aed_cents?: number | null
  cost_video_aed_cents?: number | null
  cost_bundle_aed_cents?: number | null
  cost_monthly_aed_cents?: number | null
  /** Who researched the rate, when, and anything they wanted to say about it. */
  cost_captured_by_email?: string | null
  cost_captured_at?: string | null
  cost_note?: string | null
  /** Every deliverable added up, so "has any pricing at all" is one check. */
  cost_total_cents?: number
  sell_total_cents?: number
  /** Whose job this row is: the talent team researches the cost, leadership sets the sell. */
  lane?: 'needs_cost' | 'needs_sell' | 'check_price'
  /** Where the row came from: Scout's first message, a colleague, an import, or older. */
  origin?: 'scout' | 'submitted' | 'imported' | 'legacy'
  /** Sell at or below cost on some deliverable: the rate needs checking (never auto-fixed). */
  price_check?: boolean
  city?: string | null
  contact_email?: string | null
  contact_phone?: string | null
  /** What Scout already did. The chase after this is the talent team's, by hand. */
  scout_dm?: boolean | null
  scout_email?: boolean | null
  scout_whatsapp?: boolean | null
  scout_messaged_at?: string | null
  scout_replied_at?: string | null
  scout_reply?: string | null
  /** Why this creator is in the queue, in words. */
  waiting_for?: string
  /** Which area they were sourced for, and the brand behind it. */
  sourced_for_list_id?: string | null
  sourced_for?: string | null
  sourced_for_brand?: string | null
  sourced_brief?: Record<string, any> | null
  /** Analytics are held until approval — nothing has been spent on them yet. */
  analytics_waiting_on_approval?: boolean
}

export const creatorIntakeApi = {
  /**
   * Add creators by handle alone. No pricing fields exist on this path, by design.
   *
   * `list_id` is which area they were found for. Carrying it is what lets approval put them
   * back into that area in the same motion, instead of the approver having to remember which
   * brand the handle was researched for.
   */
  add: (payload: { usernames: string[]; categories?: string[]; country?: string; note?: string
                   list_id?: string }) =>
    call(`${BASE}/influencers/intake`, { method: 'POST', body: JSON.stringify(payload) }),

  /** Everyone we hold, each in one group by what they need next. Money follows the viewer's role. */
  groups: (): Promise<{ data: CreatorGroupsData }> => call(`${BASE}/influencers/groups`),

  /** An approved app user joins Creators, waiting for their rates. Nothing is sent to them. */
  addFromApp: (username: string): Promise<{ data: { id: string; username: string } }> =>
    call(`${BASE}/influencers/from-app`, { method: 'POST', body: JSON.stringify({ username }) }),

  /** Everyone who cannot be quoted yet: new arrivals, and anyone still missing a sell price. */
  reviewQueue: (): Promise<{ data: {
    items: PendingCreator[]; count: number
    needs_cost: number; needs_sell: number
    scope: 'leadership' | 'talent' | 'account' | 'none'
  } }> => call(`${BASE}/influencers/review-queue`),

  /**
   * Record what a creator charges us. Open to the talent team on purpose — the person who
   * negotiated the rate is the person who should type it in.
   */
  captureCost: (id: string, payload: { cost_pricing: Record<string, number>; note?: string }) =>
    call(`${BASE}/influencers/${id}/cost`, { method: 'POST', body: JSON.stringify(payload) }),

  /** Price and release into the master database. Refused without a sell price. */
  approve: (id: string, payload: { sell_pricing?: Record<string, number>; tier?: string }) =>
    call(`${BASE}/influencers/${id}/approve`, { method: 'POST', body: JSON.stringify(payload) }),

  /** Turn down — the row and every researched rate are kept. */
  reject: (id: string, reason?: string) =>
    call(`${BASE}/influencers/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }),
}
