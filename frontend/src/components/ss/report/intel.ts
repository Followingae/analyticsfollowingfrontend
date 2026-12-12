/**
 * Strategist findings for Competitors and Mentions, the creators behind them, and the PDF report paths.
 * Contract: afb-selfserve app/api/selfserve_report_routes.py
 *   GET /ss/intel/competitors?range=  GET /ss/intel/mentions?range=  GET /ss/report/{module}.pdf?range=
 * With ?fixtures=1 the calls answer from the fixtures below (review mode).
 */
import { fixturesOn, ssRaw } from '@/services/ssApi'
import type { Finding, SellFormat } from '@/services/ssSell'

export type ReportModule = 'account' | 'competitors' | 'mentions' | 'match' | 'planner'
export const reportPath = (m: ReportModule, range?: string, extra: Record<string, string> = {}) => {
  const q = new URLSearchParams({ ...(range ? { range } : {}), ...extra }).toString()
  return `/ss/report/${m}.pdf${q ? `?${q}` : ''}`
}

export interface IntelFinding {
  id: string
  kind: 'works' | 'collabs' | 'beats' | 'fans'
  severity: 'high' | 'info'
  title: string
  body: string
  evidence: { label: string; value: string }[]
  rival?: string
  action: { label: string; need: string; niche?: string | null; formats?: string[]; handles?: string[] }
}

export interface HireCreator {
  username: string
  full_name?: string | null
  avatar_url?: string | null
  followers?: number | null
  profile_id?: string | null
  in_our_network: boolean
  price_from_aed_cents?: number | null
  price_from_label?: string | null
  /** Competitors: */
  worked_with?: string[]
  posts?: number
  views?: number | null
  avg_views?: number | null
  vs_brand_posts?: number | null
  /** Mentions: */
  mentions?: number
  likes?: number | null
  value_label?: string | null
  media?: string | null
}

export interface RivalIntel {
  username: string; full_name: string; logo?: string | null; followers?: number | null
  posts: number; creator_posts: number; own_median_views?: number | null
  best_posts: { shortcode: string; thumb?: string | null; type: string; er_pct?: number | null; views?: number | null; url?: string | null }[]
  findings: IntelFinding[]
}

export interface CompetitorIntel {
  has_data: boolean; findings: IntelFinding[]; per_rival: RivalIntel[]; creators: HireCreator[]
  you?: { creator_posts: number; posts: number }
}

export interface MentionIntel {
  has_data: boolean; findings: IntelFinding[]; fans: HireCreator[]
  formats: { type: string; n: number; median_views?: number | null; median_er?: number | null }[]
  totals?: { mentions: number; creators: number; views?: number | null; value_label?: string | null }
}

const SELL: SellFormat[] = ['reel', 'post', 'story']

/** An intel finding in the shared FindingCard shape (needs without handles open the ShortlistSheet). */
export function toFinding(f: IntelFinding): Finding {
  return {
    id: f.id, title: f.title, body: f.body, severity: f.severity === 'high' ? 'high' : 'low',
    evidence: { kind: 'figures', figures: f.evidence.slice(0, 4) },
    action: { label: f.action.label, need: f.action.need, niche: f.action.niche ?? null,
              formats: (f.action.formats || []).filter((x): x is SellFormat => SELL.includes(x as SellFormat)) },
  }
}

export const intelApi = {
  competitors: async (range: string): Promise<CompetitorIntel> =>
    fixturesOn() ? FX_COMP : ssRaw(`/ss/intel/competitors?range=${range}`),
  mentions: async (range: string): Promise<MentionIntel> =>
    fixturesOn() ? FX_MENTIONS : ssRaw(`/ss/intel/mentions?range=${range}`),
}

/* ── fixtures (review mode) ─────────────────────────────────────────────── */
const av = (n: number) => `https://cdn.following.ae/ss/fixtures/avatar-${n}.webp`
const FX_CREATORS: HireCreator[] = [
  { username: 'tasha.tries.it', full_name: 'Tasha', followers: 204812, profile_id: 'fx-1', in_our_network: true, price_from_aed_cents: 515000, price_from_label: '5,150', worked_with: ['dominosuae', 'papajohnsuae', 'shakeshackme'], posts: 4, views: 601260, avg_views: 150315, vs_brand_posts: 46.1, avatar_url: av(1) },
  { username: 'cuptaleswithsafia', full_name: 'Safia and Faiz', followers: 374230, profile_id: 'fx-2', in_our_network: true, price_from_aed_cents: 420000, price_from_label: '4,200', worked_with: ['papajohnsuae', 'shakeshackme'], posts: 2, views: 149238, avg_views: 74619, vs_brand_posts: 13.3, avatar_url: av(2) },
  { username: 'z.blogs', followers: 215000, profile_id: 'fx-3', in_our_network: true, worked_with: ['dominosuae'], posts: 2, views: 58000, avg_views: 29000, vs_brand_posts: 11.4, avatar_url: av(3) },
  { username: 'newfoodie.ae', followers: 18400, profile_id: null, in_our_network: false, worked_with: ['mcdonaldsuae'], posts: 1, views: 9200, avg_views: 9200 },
]
export const FX_COMP: CompetitorIntel = {
  has_data: true,
  you: { creator_posts: 111, posts: 60 },
  findings: [
    { id: 'set_shared', kind: 'collabs', severity: 'high', title: '4 creators work across your rivals', body: 'They have posted for two or more of the brands you track, so they already know the category and its audience.', evidence: [{ label: '@tasha.tries.it', value: '3 rivals' }, { label: '@cuptaleswithsafia', value: '2 rivals' }], action: { label: 'Get pricing for these creators', need: 'creators who work across my rivals', handles: ['tasha.tries.it', 'cuptaleswithsafia'] } },
    { id: 'set_volume', kind: 'beats', severity: 'high', title: 'Shake Shack ME leads on creator volume', body: '120 creator posts for them in this period against 111 for you.', evidence: [{ label: 'Shake Shack ME', value: '120 creator posts' }, { label: 'You', value: '111 creator posts' }], action: { label: 'Plan a creator push', need: 'a creator push to match my rivals' } },
    { id: 'set_format', kind: 'works', severity: 'info', title: 'Reels win across the category', body: 'Across 90 rival Reels the median engagement is 0.91%; yours is 0.09%.', evidence: [{ label: 'Rival Reels read', value: '90' }], action: { label: 'Get pricing for Reels creators', need: 'reel creators', formats: ['reel'] } },
  ],
  per_rival: [
    { username: 'dominosuae', full_name: "Domino's Pizza UAE", followers: 48374, posts: 41, creator_posts: 78, own_median_views: 1600, best_posts: [],
      findings: [{ id: 'dominosuae_creators', kind: 'collabs', severity: 'high', title: "Domino's works with 69 creators", body: '69 creators posted about them 78 times in this period. Those posts reached 9.4 times the views of their own.', evidence: [{ label: 'Creator posts', value: '78' }, { label: 'Median views, creator posts', value: '15K' }], rival: 'dominosuae', action: { label: 'Hire their creators', need: 'creators who worked with @dominosuae', handles: ['tasha.tries.it', 'z.blogs'] } }] },
  ],
  creators: FX_CREATORS,
}
export const FX_MENTIONS: MentionIntel = {
  has_data: true,
  totals: { mentions: 28, creators: 25, views: 795000, value_label: '36,100' },
  formats: [{ type: 'reel', n: 23, median_views: 2200, median_er: 0.04 }, { type: 'post', n: 3 }],
  findings: [
    { id: 'fans_reach', kind: 'fans', severity: 'high', title: '@hussainbinzayed drives the most free reach', body: 'Your top 3 fans brought 89% of all mention views this period, without a brief or a fee.', evidence: [{ label: '@hussainbinzayed', value: '330K views, 1 mention' }, { label: '@youseefsaiid', value: '313K views, 1 mention' }], action: { label: 'Turn your best fans into paid creators', need: 'my best fans as paid creators', handles: ['hussainbinzayed', 'z.blogs'] } },
    { id: 'fans_format', kind: 'works', severity: 'info', title: 'Reels about you work best', body: '23 Reels mentioned you, with a median 2.2K views.', evidence: [{ label: 'Reels', value: '23 mentions' }], action: { label: 'Brief Reels from fans', need: 'reel creators who already post about me', formats: ['reel'] } },
  ],
  fans: [
    { username: 'hussainbinzayed', followers: 255922, profile_id: 'fx-5', in_our_network: true, mentions: 1, views: 330348, price_from_label: '7,000', price_from_aed_cents: 700000, value_label: '7,000', avatar_url: av(4) },
    { username: 'youseefsaiid', profile_id: null, in_our_network: false, mentions: 1, views: 313378, value_label: '600' },
    { username: 'z.blogs', followers: 215000, profile_id: 'fx-3', in_our_network: true, mentions: 2, views: 65000, avatar_url: av(3) },
  ],
}
