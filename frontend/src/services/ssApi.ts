/**
 * Self-serve intelligence modules: the typed client for /api/v1/ss/* and the self-serve
 * billing routes.
 *
 * Every call is team-scoped on the server. A 402 means credits are short and arrives as
 * SsCreditsError (required, balance) so the page can offer a top-up instead of an error.
 *
 * Fixtures: with NEXT_PUBLIC_SS_FIXTURES=1, or ?fixtures=1 in the URL (kept for that tab
 * only, until ?fixtures=0), reads come from ./ssFixtures instead of the server.
 * Off by default; the product always talks to the real API.
 */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'
import * as ad from './ssAdapt'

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
  /** Opened free by Following, with the end date when there is one. */
  free?: boolean
  free_until?: string | null
  /** monthly: switched on and off; per_use: always on, charged per action. */
  kind?: 'monthly' | 'per_use'
  paused_reason?: string | null
  next_action?: string | null
}

export interface SsOverview {
  plan: { key: string; label: string; credits_month: number; interval?: 'monthly' | 'annual' | null; renews_at?: string | null }
  credits: { balance: number; next_charge: number; next_charge_at?: string | null }
  checklist: { instagram_connected: boolean; first_report: boolean; module_tried: boolean }
  modules: SsModule[]
  is_superadmin?: boolean
  account?: { handle?: string | null; state?: string | null }
  start?: StartState | null
  /** No plan and no agreement: credits cannot be bought yet. */
  needs_plan?: boolean
  /** The server's one card for this screen (upsell.pick), or null. */
  upsell?: { moment: string; eyebrow: string; title: string; line: string; cta: string } | null
}

export type StartNeed = 'campaign' | 'self' | 'creator'
/** The two sign-up answers. `ask` is true for a brand that has not answered and has nothing with us yet. */
export interface StartState { done: boolean; need: StartNeed | null; instagram: string | null; ask?: boolean }

export interface AccountStatus {
  state: 'none' | 'reading' | 'ready' | 'failed'
  username?: string | null
  avatar?: string | null
  followers?: number | null
  posts_total?: number | null
  posts_read?: number | null
  error?: string | null
  /** Why a read failed: each has its own screen. */
  reason?: 'not_found' | 'private' | 'read_failed' | null
  last_report_at?: string | null
}

/** value is null when the sample is too small: show the label as the line, never "null". */
export interface Insight { value: string | null; label: string }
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
  /** The brief constructor's answers, kept so a save only changes the fields edited here. */
  answers?: Record<string, unknown>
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
  needs_plan?: boolean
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
  /* Live by default. Fixtures only when this tab was opened with ?fixtures=1 (kept for the tab
     until ?fixtures=0), or inside the local preview harness. Never sticky across tabs, so a
     real page cannot silently read fixtures. */
  const q = new URLSearchParams(window.location.search).get('fixtures')
  if (q === '1') sessionStorage.setItem('ss-fixtures', '1')
  if (q === '0') { sessionStorage.removeItem('ss-fixtures'); localStorage.removeItem('ss-fixtures') }
  if (window.location.pathname.startsWith('/ss-preview')) return localStorage.getItem('ss-fixtures') === '1'
  return sessionStorage.getItem('ss-fixtures') === '1'
}

async function raw(path: string, init: RequestInit = {}): Promise<any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (fixturesOn()) {
    // Dev only: the in-memory stand-in answers the same routes with the same shapes.
    const { fixtureRaw } = await import('./ssFixtures')
    try { return await fixtureRaw(path, init) } catch (e) {
      const x = e as { status?: number; detail?: { required?: number; balance?: number }; message: string }
      if (x.status === 402) throw new SsCreditsError('Not enough credits', Number(x.detail?.required ?? 0), Number(x.detail?.balance ?? 0))
      throw new SsError(x.message, x.status || 500)
    }
  }
  const method = (init.method || 'GET').toUpperCase()
  const res = await fetchWithAuth(`${V1}${path}`, {
    ...init,
    headers: { ...(method !== 'GET' ? { 'Content-Type': 'application/json' } : {}), ...(init.headers || {}) },
  })
  if (res.status === 204) return undefined
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    const d = body?.detail
    const msg = typeof d === 'string' ? d : d?.message || body?.message || `Request failed (${res.status})`
    if (res.status === 402) {
      throw new SsCreditsError(msg, Number(d?.required ?? body?.required ?? 0), Number(d?.balance ?? body?.balance ?? 0))
    }
    throw new SsError(msg, res.status)
  }
  return body && typeof body === 'object' && 'data' in body ? body.data : body
}

/** Shared with ssDepth.ts (contract v2). */
export const ssRaw = raw
const get = (path: string) => raw(path)
const post = (path: string, body?: unknown) => raw(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) })
const patch = (path: string, body: unknown) => raw(path, { method: 'PATCH', body: JSON.stringify(body) })

/** Every endpoint: the real route, adapted to the UI types (fixtures answer inside raw()). */
async function ep<T>(_path: string, live: () => Promise<T>, _init: RequestInit = {}): Promise<T> {
  return live()
}
const P: RequestInit = { method: 'POST' }
const BILLING_BACK = '/billing?tab=overview'

/* ── endpoints ─────────────────────────────────────────────────────────── */

export interface CheckoutOffer { code: string; name: string; kind: 'percent' | 'amount' | 'bonus' | 'pack'; value: number; price_aed: number | null; applies: 'plan' | 'topup' | 'both'; line: string }
/** The discount code typed in this visit. It goes with the next purchase it is made for. */
const OFFER_KEY = 'following-offer'
export const offerStore = {
  get: (): CheckoutOffer | null => { try { return JSON.parse(sessionStorage.getItem(OFFER_KEY) || 'null') } catch { return null } },
  set: (o: CheckoutOffer | null) => { try { if (o) sessionStorage.setItem(OFFER_KEY, JSON.stringify(o)); else sessionStorage.removeItem(OFFER_KEY) } catch { /* private window */ } },
}
const codeFor = (buying: 'plan' | 'topup' | 'pack') => {
  const o = offerStore.get()
  if (!o || (o.kind === 'pack') !== (buying === 'pack')) return undefined
  return buying === 'pack' || o.applies === 'both' || o.applies === buying ? o.code : undefined
}

export const ssApi = {
  overview: () => ep<SsOverview>('/ss/overview', async () => ad.overview(await get('/ss/overview'))),
  setModule: (key: ModuleKey, on: boolean) => ep<SsModule>(`/ss/modules/${key}`,
    async () => ad.ssModule((await post(`/ss/modules/${key}/toggle`, { on })).module), P),

  start: {
    get: () => ep<StartState>('/ss/start', () => get('/ss/start')),
    save: (b: { need: StartNeed; instagram?: string; goal?: string; budget?: string; when?: string }) => ep<StartState>('/ss/start', () => post('/ss/start', b), P),
  },
  intros: {
    get: () => raw('/ss/intros') as Promise<{ modules: Partial<Record<ModuleKey, { seen: boolean; seen_by: string | null; seen_at: string | null }>> }>,
    mark: (module: ModuleKey, seen = true) => raw(`/ss/intros/${module}`, { method: 'POST', body: JSON.stringify({ seen }) }),
  },
  account: {
    connect: (username: string) => ep<AccountStatus>('/ss/account/connect', async () => ad.accountStatus(await post('/ss/account/connect', { username })), P),
    instagramStart: async () => (await post('/ss/account/instagram/start', {})) as { url: string },
    status: () => ep<AccountStatus>('/ss/account/status', async () => ad.accountStatus(await get('/ss/account/status'))),
    report: () => ep<AccountReport>('/ss/account/report', async () => ad.accountReport(await get('/ss/account/report'))),
  },

  mentions: {
    list: () => ep<MentionsResponse>('/ss/mentions', async () => ad.mentions(await get('/ss/mentions'))),
    reuse: (id: string) => ep<{ id: string; status: string }>(`/ss/mentions/${id}/reuse-request`, () => post(`/ss/mentions/${id}/reuse-request`, {}), P),
    invite: (mention_ids: string[]) => ep<{ invited: number }>('/ss/mentions/invite', () => post('/ss/mentions/invite', { mention_ids }), P),
  },

  competitors: {
    suggest: () => ep<{ items: RivalSuggestion[] }>('/ss/competitors/suggest',
      async () => ({ items: ((await get('/ss/competitors/suggest')).items || []).map(ad.rivalSuggestion) })),
    build: (usernames: string[]) => ep<CompetitorsResponse>('/ss/competitors', async () => {
      await post('/ss/competitors', { usernames })
      return ad.competitors(await get('/ss/competitors'))
    }, P),
    get: () => ep<CompetitorsResponse>('/ss/competitors', async () => ad.competitors(await get('/ss/competitors'))),
    /** A brand name in, its Instagram account out: finding the right one is our job, not theirs. */
    resolve: async (name: string) => { const r = await get(`/ss/competitors/resolve?name=${encodeURIComponent(name)}`); return { best: ad.rivalSuggestion(r.best), others: (r.others || []).map(ad.rivalSuggestion) } as { best: RivalSuggestion; others: RivalSuggestion[] } },
  },

  planner: {
    generate: (period: PlanPeriod) => ep<PlannerResponse>('/ss/planner/generate', async () => {
      await post('/ss/planner/generate', { period })
      return ssApi.planner.items()
    }, P),
    items: (from?: string, to?: string) => {
      const q = new URLSearchParams()
      if (from) q.set('from', from)
      if (to) q.set('to', to)
      const s = q.toString()
      const path = `/ss/planner/items${s ? `?${s}` : ''}`
      return ep<PlannerResponse>(path, async () => {
        const [items, plans] = await Promise.all([get(path), get('/ss/planner/plans')])
        return ad.planner(items, plans)
      })
    },
    update: (id: string, body: Partial<Pick<PlanItem, 'date' | 'time' | 'title' | 'caption'>>) =>
      ep<PlanItem>(`/ss/planner/items/${id}`, async () => ad.planItem((await patch(`/ss/planner/items/${id}`, body)).item), { method: 'PATCH', body: JSON.stringify(body) }),
    toBrief: (id: string) => ep<PlanItem & { brief_id?: string | null }>(`/ss/planner/items/${id}/to-brief`, async () => {
      const r = await post(`/ss/planner/items/${id}/to-brief`)
      return { ...ad.planItem(r.item), brief_id: r.brief_id ?? null }
    }, P),
    exportIcs: async (): Promise<Blob> => {
      if (fixturesOn()) return new Blob(['BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n'], { type: 'text/calendar' })
      const res = await fetchWithAuth(`${V1}/ss/planner/export.ics`)
      if (!res.ok) throw new SsError('Could not export the calendar', res.status)
      return res.blob()
    },
  },

  match: {
    search: (q: MatchQuery) => ep<MatchResponse>('/ss/match/search', async () => {
      const r = await post('/ss/match/search', ad.matchQuery(q))
      return { search_id: r.search_id ?? null, results: (r.items || []).map(ad.matchResult) }
    }, { method: 'POST', body: JSON.stringify(q) }),
    /** The team's latest saved search (free read), or null. */
    last: () => ep<MatchResponse | null>('/ss/match/searches', async () => {
      const list = await get('/ss/match/searches')
      const first = (list.items || [])[0]
      if (!first) return null
      const r = await get(`/ss/match/searches/${first.id}`)
      return { search_id: r.search_id ?? first.id, results: (r.items || []).map(ad.matchResult) }
    }),
    shortlist: (creator_ids: string[]) => ep<{ list_id?: string; added?: number }>('/ss/match/shortlist',
      () => post('/ss/match/shortlist', { profile_ids: creator_ids }), P),
    pricingRequest: (creator_ids: string[], note?: string) => ep<{ request_id?: string; status?: string }>('/ss/match/pricing-request',
      () => post('/ss/match/pricing-request', { profile_ids: creator_ids, note }), P),
  },

  briefs: {
    list: () => ep<{ items: BriefSummary[] }>('/ss/briefs', async () => ({ items: ((await get('/ss/briefs')).items || []).map(ad.briefSummary) })),
    draft: (body: { plan_item_ids?: string[]; creator_ids?: string[]; note?: string }) => ep<Brief>('/ss/briefs/draft',
      async () => ad.brief(await post('/ss/briefs/draft', { plan_item_ids: body.plan_item_ids, profile_ids: body.creator_ids, note: body.note })),
      { method: 'POST', body: JSON.stringify(body) }),
    get: (id: string) => ep<Brief>(`/ss/briefs/${id}`, async () => ad.brief(await get(`/ss/briefs/${id}`))),
    update: (id: string, body: Partial<Brief>) => ep<Brief>(`/ss/briefs/${id}`,
      async () => ad.brief(await patch(`/ss/briefs/${id}`, { answers: ad.briefAnswers(body) })), { method: 'PATCH', body: JSON.stringify(body) }),
    send: (id: string) => ep<Brief>(`/ss/briefs/${id}/send`, async () => ad.brief(await post(`/ss/briefs/${id}/send`)), P),
  },

  upsell: (moment: UpsellMoment, payload: Record<string, unknown> = {}) => ep<{ id?: string; status?: string }>('/ss/upsell',
    () => post('/ss/upsell', { moment: ad.UPSELL[moment], payload: { ...payload, from: moment } }), { method: 'POST', body: JSON.stringify({ moment, payload }) }),

  billing: {
    get: () => ep<SsBilling>('/ss/billing', async () => {
      const [s, l] = await Promise.all([get('/ss/billing/summary'), get('/ss/billing/ledger?limit=20').catch(() => null)])
      return ad.billing(s, l)
    }),
    checkoutPlan: (plan: string, interval: 'monthly' | 'annual', done = BILLING_BACK, back = BILLING_BACK) => ep<{ url: string }>('/ss/billing/checkout',
      () => post('/ss/billing/checkout', { tier: plan, interval, success_path: done, cancel_path: back, code: codeFor('plan') }), P),
    /** pack = the summary's top-up id (topup_500 / topup_1500); quantity 1..10. Returns to ?credits=success&session_id=. */
    topup: (pack: string, quantity = 1, done = BILLING_BACK, back = BILLING_BACK) => ep<{ url: string }>('/ss/billing/topup',
      () => post('/ss/billing/topup', { package: pack, quantity: Math.max(1, Math.min(10, quantity)), success_path: done, cancel_path: back, code: codeFor(pack === 'pack' ? 'pack' : 'topup') }), P),
    /** What a discount code gives. Nothing is used until the payment goes through. */
    offer: (code: string) => ep<CheckoutOffer>('/ss/billing/offer', () => post('/ss/billing/offer', { code }), P),
    /** A code for free credits. */
    code: (code: string) => ep<{ credits_added: number }>('/ss/billing/code', () => post('/ss/billing/code', { code }), P),
    /** What a returning Stripe Checkout session did (credits added, plan bought). */
    session: (id: string) => ep<{ status?: string; payment_status?: string; kind?: 'topup' | 'plan'; credits_added?: number | null; tier?: string | null }>(
      `/ss/billing/session/${id}`, async () => {
        const s = await get(`/ss/billing/session/${encodeURIComponent(id)}`)
        if (s?.status === 'complete') offerStore.set(null)  // each code is used once
        return s
      }),
    /** Card, invoices and plan changes happen in the Stripe portal. */
    portal: () => ep<{ url: string }>('/ss/billing/portal', () => post('/ss/billing/portal', { return_path: BILLING_BACK }), P),
    cancel: () => ep<{ cancel_at_period_end?: boolean; ends_at?: string | null }>('/ss/billing/cancel', () => post('/ss/billing/cancel'), P),
    /** Undo a pending cancel (cancel_at_period_end back to false). */
    resume: () => ep<{ ok: boolean }>('/ss/billing/resume', () => post('/ss/billing/resume'), P),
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
