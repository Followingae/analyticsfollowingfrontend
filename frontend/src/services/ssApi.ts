/**
 * Self-serve intelligence modules: the typed client for /api/v1/ss/* and the self-serve
 * billing routes.
 *
 * Every call is team-scoped on the server. A 402 means credits are short and arrives as
 * SsCreditsError (required, balance) so the page can offer a top-up instead of an error.
 *
 * Fixtures: with NEXT_PUBLIC_SS_FIXTURES=1, or ?fixtures=1 once in the URL (kept in
 * localStorage until ?fixtures=0), reads come from ./ssFixtures instead of the server.
 * Off by default; the product always talks to the real API.
 */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'

/* ── types ─────────────────────────────────────────────────────────────── */

export type ModuleKey = 'account' | 'mentions' | 'competitors' | 'planner' | 'match' | 'briefs'
export type ModuleStatus = 'on' | 'off' | 'paused'
export type ContentType = 'Reel' | 'Carousel' | 'Story' | 'Post'

export interface SsModule {
  key: ModuleKey
  label?: string
  status: ModuleStatus
  /** Credits charged each month while on; 0 for pay-per-use modules. */
  monthly_credits: number
  /** One-off price shown on the locked card (e.g. 10 a search). */
  unit_credits?: number | null
  unit_label?: string | null
  renews_at?: string | null
  /** A small count for the sidebar (new mentions, drafts waiting). */
  badge?: number | null
}

export interface SsOverview {
  plan: { key: string; label: string; credits_month: number; interval?: 'monthly' | 'annual' | null; renews_at?: string | null }
  credits: { balance: number; next_charge: number; next_charge_at?: string | null }
  checklist: { instagram_connected: boolean; first_report: boolean; module_tried: boolean }
  modules: SsModule[]
  is_superadmin?: boolean
}

export interface AccountStatus {
  state: 'none' | 'reading' | 'ready' | 'failed'
  username?: string | null
  avatar?: string | null
  followers?: number | null
  posts_total?: number | null
  posts_read?: number | null
  error?: string | null
}

export interface Insight { value: string; label: string }
export interface FormatShare { type: ContentType; share_pct: number; avg_reach?: number | null }
export interface TopPost { shortcode: string; thumb?: string | null; type: ContentType; reach?: number | null; likes?: number | null; posted_at?: string | null; caption?: string | null }
export interface Lift { label: string; lift_pct: number; detail?: string | null }

export interface AccountReport {
  headline_insights: Insight[]
  best_time?: string | null
  best_day?: string | null
  /** 7 rows (Mon..Sun) of 24 hourly scores 0..1. */
  heatmap?: number[][] | null
  format_mix: FormatShare[]
  top_posts: TopPost[]
  what_lifts: Lift[]
  changes_since_last: string[]
  generated_at?: string | null
  history?: { generated_at: string; headline: string }[] | null
  collab_lift_pct?: number | null
}

export interface Mention {
  id: string
  username: string
  full_name?: string | null
  avatar?: string | null
  followers?: number | null
  shortcode?: string | null
  type: 'post' | 'reel' | 'story'
  posted_at: string
  media_url?: string | null
  est_value_cents?: number | null
  status: 'new' | 'asked' | 'invited'
  in_our_database?: boolean
}

export interface MentionsResponse {
  summary: { count_month: number; month_label?: string | null; stories_saved: number | null; value_cents: number | null; creators?: number | null }
  items: Mention[]
  last_pulled_at?: string | null
}

export interface RivalSuggestion { username: string; full_name?: string | null; avatar?: string | null; followers?: number | null; category?: string | null; reason?: string | null }

export interface BuildJob {
  state: 'queued' | 'running' | 'done' | 'failed'
  steps: { label: string; state: 'pending' | 'running' | 'done' | 'failed'; log?: string | null; meta?: string | null }[]
}

export interface Rival {
  username: string
  full_name?: string | null
  logo?: string | null
  followers?: number | null
  posts_per_week?: number | null
  creators_count?: number | null
  creators_per_month?: number | null
  rehire_rate?: number | null
  top_posts?: TopPost[]
}

export interface CompetitorsResponse {
  state: 'none' | 'building' | 'ready'
  job?: BuildJob | null
  month_label?: string | null
  scope_label?: string | null
  share_of_voice: { username: string; label: string; logo?: string | null; share_pct: number; is_you?: boolean }[]
  rivals: Rival[]
  their_creators: { id: string; username: string; full_name?: string | null; avatar?: string | null; followers?: number | null; brands: string[] }[]
  gaps: string[]
  updated_at?: string | null
}

export type PlanPeriod = 'month' | 'quarter' | 'year'
export type PlanItemStatus = 'draft' | 'approved' | 'in_brief' | 'produced'

export interface PlanItem {
  id: string
  date: string // YYYY-MM-DD
  time?: string | null
  type: ContentType
  title: string
  caption?: string | null
  why?: string | null
  status: PlanItemStatus
}

export interface PlannerResponse {
  plan?: { id: string; period: PlanPeriod; start: string; end?: string | null } | null
  items: PlanItem[]
}

export interface MatchQuery { goal: string; budget_band: string; location: string; niche: string; from_mentions?: boolean; from_competitor?: string | null }

export interface MatchResult {
  id: string
  username: string
  full_name?: string | null
  avatar?: string | null
  followers?: number | null
  location?: string | null
  niche?: string | null
  score: number // 0..100
  reasons: string[]
  /** Sell price only where visible to this brand; null = price on request. */
  sell_price_cents?: number | null
}

export interface MatchResponse { search_id?: string | null; results: MatchResult[] }

export type BriefStatus = 'draft' | 'sent' | 'quote_ready' | 'booked'

export interface BriefSummary { id: string; title: string; status: BriefStatus; updated_at?: string | null; creators?: number | null; posts?: number | null }

export interface Brief extends BriefSummary {
  objective?: string | null
  audience?: string | null
  key_messages?: string[] | null
  deliverables?: { type: string; count: number }[] | null
  timeline?: string | null
  budget_band?: string | null
  dos?: string[] | null
  donts?: string[] | null
  creators_list?: { id: string; username: string; avatar?: string | null }[] | null
  plan_items?: { id: string; title: string; date: string; type: ContentType }[] | null
}

export type UpsellMoment = 'pricing_request' | 'competitor_gap' | 'planner' | 'mentions' | 'credits' | 'sidebar_brief' | 'account_collabs'

export interface PlanOption { key: 'starter' | 'growth' | 'pro'; label: string; monthly_cents: number; annual_cents: number; credits_month: number; current?: boolean }
export interface TopupPack { key: string; credits: number; price_cents: number }
export interface UsageRow { module: ModuleKey | 'other'; label: string; credits: number }
export interface LedgerRow { id: string; at: string; action: string; label: string; credits: number }

export interface SsBilling {
  plan: { key: string; label: string; status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'free'; interval?: 'monthly' | 'annual' | null;
          price_cents?: number | null; renews_at?: string | null; cancel_at_period_end?: boolean }
  credits: { balance: number; included_month: number; next_charge: number; next_charge_at?: string | null }
  usage: UsageRow[]
  ledger?: LedgerRow[]
  plans: PlanOption[]
  topups: TopupPack[]
  payment_method?: { brand: string; last4: string; exp: string } | null
  can_manage_card?: boolean
}

/* ── errors ────────────────────────────────────────────────────────────── */

export class SsError extends Error {
  status: number
  constructor(message: string, status: number) { super(message); this.status = status }
}

export class SsCreditsError extends SsError {
  required: number
  balance: number
  constructor(message: string, required: number, balance: number) { super(message, 402); this.required = required; this.balance = balance }
}

/* ── transport ─────────────────────────────────────────────────────────── */

const V1 = `${API_CONFIG.BASE_URL}/api/v1`

export function fixturesOn(): boolean {
  if (process.env.NEXT_PUBLIC_SS_FIXTURES === '1') return true
  if (typeof window === 'undefined') return false
  const q = new URLSearchParams(window.location.search).get('fixtures')
  if (q === '1') localStorage.setItem('ss-fixtures', '1')
  if (q === '0') localStorage.removeItem('ss-fixtures')
  return localStorage.getItem('ss-fixtures') === '1'
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (fixturesOn()) {
    const { fixture } = await import('./ssFixtures')
    return fixture<T>(path, init)
  }
  const method = (init.method || 'GET').toUpperCase()
  const res = await fetchWithAuth(`${V1}${path}`, {
    ...init,
    headers: { ...(method !== 'GET' ? { 'Content-Type': 'application/json' } : {}), ...(init.headers || {}) },
  })
  if (res.status === 204) return undefined as T
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    const d = body?.detail
    const msg = typeof d === 'string' ? d : d?.message || body?.message || `Request failed (${res.status})`
    if (res.status === 402) {
      throw new SsCreditsError(msg, Number(d?.required ?? body?.required ?? 0), Number(d?.balance ?? body?.balance ?? 0))
    }
    throw new SsError(msg, res.status)
  }
  return body as T
}

const post = <T>(path: string, body?: unknown) => call<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) })
const patch = <T>(path: string, body: unknown) => call<T>(path, { method: 'PATCH', body: JSON.stringify(body) })

/* ── endpoints ─────────────────────────────────────────────────────────── */

export const ssApi = {
  overview: () => call<SsOverview>('/ss/overview'),
  setModule: (key: ModuleKey, on: boolean) => post<SsModule>(`/ss/modules/${key}`, { on }),

  account: {
    connect: (username: string) => post<AccountStatus>('/ss/account/connect', { username }),
    status: () => call<AccountStatus>('/ss/account/status'),
    report: () => call<AccountReport>('/ss/account/report'),
  },

  mentions: {
    list: () => call<MentionsResponse>('/ss/mentions'),
    reuse: (id: string) => post<Mention>(`/ss/mentions/${id}/reuse-request`),
    invite: (mention_ids: string[]) => post<{ ok: boolean }>('/ss/mentions/invite', { mention_ids }),
  },

  competitors: {
    suggest: () => call<{ items: RivalSuggestion[] }>('/ss/competitors/suggest'),
    build: (usernames: string[]) => post<CompetitorsResponse>('/ss/competitors', { usernames }),
    get: () => call<CompetitorsResponse>('/ss/competitors'),
  },

  planner: {
    generate: (period: PlanPeriod) => post<PlannerResponse>('/ss/planner/generate', { period }),
    items: (from?: string, to?: string) => {
      const q = new URLSearchParams()
      if (from) q.set('from', from)
      if (to) q.set('to', to)
      const s = q.toString()
      return call<PlannerResponse>(`/ss/planner/items${s ? `?${s}` : ''}`)
    },
    update: (id: string, body: Partial<Pick<PlanItem, 'date' | 'time' | 'title' | 'caption'>>) => patch<PlanItem>(`/ss/planner/items/${id}`, body),
    toBrief: (id: string) => post<PlanItem>(`/ss/planner/items/${id}/to-brief`),
    exportIcs: async (): Promise<Blob> => {
      if (fixturesOn()) return new Blob(['BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n'], { type: 'text/calendar' })
      const res = await fetchWithAuth(`${V1}/ss/planner/export.ics`)
      if (!res.ok) throw new SsError('Could not export the calendar', res.status)
      return res.blob()
    },
  },

  match: {
    search: (q: MatchQuery) => post<MatchResponse>('/ss/match/search', q),
    shortlist: (creator_ids: string[]) => post<{ ok: boolean; list_id?: string }>('/ss/match/shortlist', { creator_ids }),
    pricingRequest: (creator_ids: string[], note?: string) => post<{ ok: boolean }>('/ss/match/pricing-request', { creator_ids, note }),
  },

  briefs: {
    list: () => call<{ items: BriefSummary[] }>('/ss/briefs'),
    draft: (body: { plan_item_ids?: string[]; creator_ids?: string[] }) => post<Brief>('/ss/briefs/draft', body),
    get: (id: string) => call<Brief>(`/ss/briefs/${id}`),
    update: (id: string, body: Partial<Brief>) => patch<Brief>(`/ss/briefs/${id}`, body),
    send: (id: string) => post<Brief>(`/ss/briefs/${id}/send`),
  },

  upsell: (moment: UpsellMoment, payload: Record<string, unknown> = {}) => post<{ ok: boolean }>('/ss/upsell', { moment, payload }),

  billing: {
    get: () => call<SsBilling>('/ss/billing'),
    checkoutPlan: (plan: string, interval: 'monthly' | 'annual') => post<{ url: string }>('/ss/billing/checkout', { plan, interval }),
    topup: (pack: string, quantity = 1) => post<{ url: string }>('/ss/billing/topup', { pack, quantity }),
    portal: () => post<{ url: string }>('/ss/billing/portal'),
    cancel: () => post<{ ok: boolean; ends_at?: string | null }>('/ss/billing/cancel'),
    resume: () => post<{ ok: boolean }>('/ss/billing/resume'),
  },
}

/* ── formatting ────────────────────────────────────────────────────────── */

export const DIRHAM = '⃃'

/** Money is AED cents on the wire; the UI shows the Dirham sign, never "AED". */
export function dirhams(cents: number | null | undefined, opts: { compact?: boolean } = {}): string {
  if (cents == null) return '–'
  const v = cents / 100
  const n = opts.compact
    ? Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(v)
    : Intl.NumberFormat('en', { maximumFractionDigits: v % 1 ? 2 : 0 }).format(v)
  return `${DIRHAM}${n}`
}

export const compactNum = (n: number | null | undefined) =>
  n == null ? '–' : Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
