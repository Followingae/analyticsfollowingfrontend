/**
 * Findings that sell: the shared creator shortlist, Get pricing on it, Account findings and
 * the Instagram connection actions. Contract: afb-selfserve app/api/selfserve_routes.py
 * (POST /ss/shortlist, POST /ss/shortlist/pricing, GET /ss/account/findings, DELETE /ss/account).
 * With ?fixtures=1 every call answers from the fixtures below.
 */
import { fixturesOn, ssRaw } from './ssApi'

export type SellFormat = 'reel' | 'post' | 'story'

export interface ShortlistNeed {
  need: string
  niche?: string | null
  country?: string | null
  formats?: SellFormat[]
  count?: number
  exclude?: string[]
}

export interface ShortlistCreator {
  handle: string
  profile_id: string
  name?: string | null
  avatar_url?: string | null
  followers: number
  engagement_rate?: number | null
  country?: string | null
  niches: string[]
  why: string
  /** Sell price only, AED cents; null when the team sees prices on request. */
  price_from_aed_cents: number | null
  sample_posts: { thumb: string; views?: number | null; url?: string }[]
}

export interface Shortlist { need: string; reason: string; creators: ShortlistCreator[] }

export interface PricingSent { id: string; status: string; expected_by?: string | null; expected_reply_hours?: number }

export type Evidence =
  | { kind: 'bars'; unit: string; bars: { label: string; value: number; n?: number }[] }
  | { kind: 'series'; unit: string; points: { label: string; value: number }[] }
  | { kind: 'figures'; figures: { label: string; value: string }[] }

export interface FindingAction { label: string; need: string; niche?: string | null; country?: string | null; formats?: SellFormat[] }

export interface Finding {
  id: string
  title: string
  body: string
  severity: 'high' | 'medium' | 'low'
  evidence: Evidence
  action: FindingAction
}

export interface Findings { handle: string; posts_read: number; findings: Finding[] }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export const sellApi = {
  shortlist: async (body: ShortlistNeed): Promise<Shortlist> => {
    if (fixturesOn()) { await wait(900); return { ...FX_SHORTLIST, need: body.need } }
    return ssRaw('/ss/shortlist', { method: 'POST', body: JSON.stringify(body) })
  },
  requestPricing: async (body: { need: string; finding_id?: string | null; profile_ids: string[]; formats?: SellFormat[]; note?: string }): Promise<PricingSent> => {
    if (fixturesOn()) { await wait(700); return { id: 'fx-pr-1', status: 'sent', expected_reply_hours: 24 } }
    return ssRaw('/ss/shortlist/pricing', { method: 'POST', body: JSON.stringify(body) })
  },
  findings: async (): Promise<Findings> => {
    if (fixturesOn()) return FX_FINDINGS
    return ssRaw('/ss/account/findings')
  },
  disconnect: async (): Promise<void> => {
    if (fixturesOn()) return
    await ssRaw('/ss/account', { method: 'DELETE' })
  },
}

/* ── fixtures (also used by review mode) ───────────────────────────────── */

const cdn = (n: number) => `https://cdn.following.ae/ss/fixtures/post-${n}.webp`

export const FX_SHORTLIST: Shortlist = {
  need: 'Creators who make strong reels for our brand',
  reason: 'Picked for reel reach, engagement above creators of the same size, and food content in Dubai.',
  creators: [
    { handle: 'dubaifoodie', profile_id: 'fx-1', name: 'Sara | Dubai Food', avatar_url: null, followers: 182000, engagement_rate: 4.3,
      country: 'AE', niches: ['Food', 'Lifestyle'], why: 'Her pizza reels average 96K views, well above creators her size.', price_from_aed_cents: 420000,
      sample_posts: [{ thumb: cdn(1), views: 96000 }, { thumb: cdn(2), views: 71000 }, { thumb: cdn(3), views: 54000 }] },
    { handle: 'eatwithomar', profile_id: 'fx-2', name: 'Omar Eats', avatar_url: null, followers: 64000, engagement_rate: 6.1,
      country: 'AE', niches: ['Food'], why: '6.1% engagement and 22 brand collabs, most of them restaurant launches.', price_from_aed_cents: 180000,
      sample_posts: [{ thumb: cdn(4), views: 38000 }, { thumb: cdn(5), views: 29000 }] },
    { handle: 'thehungrylens', profile_id: 'fx-3', name: 'The Hungry Lens', avatar_url: null, followers: 410000, engagement_rate: 2.4,
      country: 'AE', niches: ['Food', 'Travel'], why: 'Largest reach here, with 210K typical views per reel.', price_from_aed_cents: null, sample_posts: [] },
  ],
}

export const FX_FINDINGS: Findings = {
  handle: 'pizzahutuae', posts_read: 58,
  findings: [
    { id: 'format_mix', severity: 'high', title: 'Reels earn 83% more, but are only 48% of your posts',
      body: 'Your reels get a median 0.42% engagement against 0.23% across all posts. Shifting more of the plan to reels is the quickest lift you have.',
      evidence: { kind: 'bars', unit: '%', bars: [{ label: 'Reels', value: 0.42, n: 28 }, { label: 'Carousels', value: 0.2, n: 12 }, { label: 'Posts', value: 0.16, n: 18 }] },
      action: { label: 'Get creators for reels', need: 'Creators who make strong reels for our brand', formats: ['reel'], country: 'AE' } },
    { id: 'collab', severity: 'high', title: 'Posts with a creator or partner earn 64% more',
      body: '11 collab posts get a median 0.38% against 0.23% on your 47 own posts. More creator collaborations is the clearest lever in your data.',
      evidence: { kind: 'bars', unit: '%', bars: [{ label: 'With a creator', value: 0.38, n: 11 }, { label: 'Your own', value: 0.23, n: 47 }] },
      action: { label: 'Get creators to collab with', need: 'Creators to co-post collab reels with our brand', formats: ['reel'], country: 'AE' } },
    { id: 'trend', severity: 'low', title: 'Engagement is up 21% on your recent posts',
      body: 'Your latest 29 posts get a median 0.26% against 0.21% on the 29 before them. Momentum like this is the right moment to add creator reach on top.',
      evidence: { kind: 'series', unit: '%', points: [0.18, 0.22, 0.2, 0.25, 0.21, 0.24, 0.27, 0.23, 0.29, 0.26, 0.3, 0.28].map((v, i) => ({ label: `W${i + 1}`, value: v })) },
      action: { label: 'Get creators to build on it', need: 'Creators to build on our recent momentum', formats: ['reel'], country: 'AE' } },
    { id: 'posting_time', severity: 'medium', title: 'Thursday 18:00 to 21:00 beats your typical post by 46%',
      body: 'Only 6 of your last 58 posts (10%) went out in that window, Dubai time. Booking creator posts into it puts paid reach where your audience already responds.',
      evidence: { kind: 'figures', figures: [{ label: 'Lift in that slot', value: '46%' }, { label: 'Posts in that slot', value: '6 of 58' }] },
      action: { label: 'Plan creator posts for this slot', need: 'Creators to post for us on Thursdays between 18:00 and 21:00', formats: ['reel'], country: 'AE' } },
  ],
}
