/**
 * Maps the /api/v1/ss/* responses (selfserve_routes.py, `data` of {success, data}) onto the
 * UI types in ./ssApi. One function per endpoint shape; nothing here invents a number.
 */
import type {
  AccountReport, AccountStatus, Brief, BriefStatus, BriefSummary, CompetitorsResponse, ContentType, Mention,
  MentionsResponse, MatchQuery, MatchResult, ModuleKey, PlanItem, PlanItemStatus, PlanPeriod, PlannerResponse,
  RivalSuggestion, SsBilling, SsModule, SsOverview, TopPost, UpsellMoment,
} from './ssApi'

type A = any // eslint-disable-line @typescript-eslint/no-explicit-any

const TYPES: Record<string, ContentType> = { reel: 'Reel', carousel: 'Carousel', story: 'Story', post: 'Post', video: 'Reel' }
export const ctype = (t: unknown): ContentType => TYPES[String(t || '').toLowerCase()] || 'Post'
const lines = (s: unknown): string[] => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean)
const num = (v: unknown): number | null => (v == null || v === '' || Number.isNaN(Number(v)) ? null : Number(v))

/* Plan allowances (plan_pricing.PLAN_METADATA), used only to size the sidebar meter. */
const PLAN_CREDITS: Record<string, number> = { free: 0, starter: 1000, growth: 2800, pro: 7000, managed: 0 }

export function ssModule(m: A): SsModule {
  return {
    key: m.key as ModuleKey, label: m.label, status: m.status, kind: m.kind,
    monthly_credits: Number(m.monthly_credits || 0), renews_at: m.renews_at ?? null,
    paused_reason: m.paused_reason ?? null, badge: m.new_count || null, free: !!m.free, free_until: m.free_until ?? null, next_action: m.next_action ?? null,
  }
}

export function overview(d: A): SsOverview {
  return {
    plan: { key: d.plan?.tier, label: d.plan?.name, credits_month: PLAN_CREDITS[d.plan?.tier] ?? 0 },
    credits: { balance: Number(d.credits?.balance || 0), next_charge: Number(d.credits?.next_monthly_charge || 0) },
    checklist: { instagram_connected: !!d.checklist?.connected, first_report: !!d.checklist?.first_report, module_tried: !!d.checklist?.tried_module },
    modules: (d.modules || []).map(ssModule),
    account: { handle: d.account?.handle ?? null, state: d.account?.state ?? null },
    needs_plan: !!d.needs_plan,
    upsell: d.upsell ?? null,
    start: d.start ?? null,
  }
}

/* ── Account Intelligence ─────────────────────────────────────────────── */

export function accountStatus(d: A): AccountStatus {
  const state = d.state === 'idle' || !d.state ? 'none' : d.state
  return {
    state, username: d.handle ?? null, avatar: d.avatar_url ?? null,
    posts_read: num(d.posts_read), posts_total: num(d.posts_target),
    error: state === 'failed' ? d.message || null : null,
    reason: state === 'failed' ? d.reason || 'read_failed' : null,
    last_report_at: d.last_report_at ?? null,
  }
}

const fmt = (v: unknown) => (typeof v === 'number' ? v.toLocaleString('en') : String(v))
const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`

function topPost(p: A): TopPost {
  return { shortcode: p.shortcode, thumb: p.thumbnail_url ?? p.thumb ?? null, type: ctype(p.type), reach: num(p.views ?? p.reach),
           likes: num(p.likes), posted_at: p.posted_at ?? null, caption: p.caption ?? null }
}

export function accountReport(d: A): AccountReport {
  const slot = d.best_time?.top_slots?.[0]
  const lifts = (d.what_lifts || []) as A[]
  return {
    headline_insights: (d.headline_insights || []).map((h: A) => ({
      value: h.value == null || h.small_sample ? null : h.unit === '%' || h.unit === 'lift_pct' ? `${String(h.key || '').startsWith('best_format') || Number(h.value) < 0 ? '' : '+'}${h.value}%` : String(h.value),
      label: h.unit === 'posts' ? 'posts a week' : h.title || h.line,
    })),
    best_time: slot ? hourLabel(Number(slot.hour)) : null,
    best_day: d.best_day?.day ?? null,
    heatmap: Array.isArray(d.best_time?.grid) && d.best_time.grid.length === 7 ? d.best_time.grid : null,
    format_mix: (d.format_mix || []).filter((f: A) => f.count > 0).map((f: A) => ({ type: ctype(f.type), share_pct: Math.round(Number(f.share || 0) * 100), avg_reach: num(f.avg_views) })),
    top_posts: (d.top_posts || []).map(topPost),
    what_lifts: lifts.map((l) => ({ label: l.label, lift_pct: Number(l.lift_pct), detail: l.line || null })),
    changes_since_last: (d.changes_since_last || []).map((c: A) => (typeof c === 'string' ? c
      : `${c.label}: ${fmt(c.before)} to ${fmt(c.after)}${c.delta_pct != null ? ` (${c.delta_pct > 0 ? '+' : ''}${c.delta_pct}%)` : ''}`)),
    generated_at: d.generated_at ?? null,
    history: (d.history || []).map((h: A) => ({ generated_at: h.generated_at,
      headline: [h.followers != null ? `${Number(h.followers).toLocaleString('en')} followers` : null, h.engagement_rate != null ? `${h.engagement_rate}% engagement` : null].filter(Boolean).join(', ') || 'Report' })),
    collab_lift_pct: num(lifts.find((l) => l.key === 'collab')?.lift_pct),
  }
}

/* ── Free mentions ────────────────────────────────────────────────────── */

export function mention(m: A): Mention {
  const c = m.creator || {}
  const t = String(m.type || 'post').toLowerCase()
  return {
    id: m.id, username: c.username, full_name: c.full_name ?? null, avatar: c.avatar_url ?? null, followers: num(c.followers),
    shortcode: m.shortcode ?? null, type: t === 'reel' || t === 'story' ? t : 'post', posted_at: m.posted_at,
    media_url: m.media_url ?? null, est_value_cents: num(m.est_value_cents), status: m.status, in_our_database: !!c.in_our_network,
  }
}

export function mentions(d: A): MentionsResponse {
  const items = (d.items || []).map(mention)
  const s = d.summary || {}
  return {
    summary: { count_month: Number(s.count_this_month || 0), month_label: new Date().toLocaleDateString('en-GB', { month: 'long' }),
               stories_saved: s.stories_saved ?? null, value_cents: num(s.value_cents_this_month),
               creators: new Set(items.map((i: Mention) => i.username)).size },
    items, last_pulled_at: s.last_pulled_at ?? null,
  }
}

/* ── Competitors ──────────────────────────────────────────────────────── */

export function rivalSuggestion(r: A): RivalSuggestion {
  return { username: r.username, full_name: r.full_name ?? null, avatar: r.avatar_url ?? null, followers: num(r.followers), category: r.category ?? null, reason: r.reason ?? null }
}

export function competitors(d: A): CompetitorsResponse {
  const set = d.set
  const base = {
    share_of_voice: (d.share_of_voice || []).map((s: A) => ({ username: s.username, label: s.is_you ? 'You' : `@${s.username}`, logo: s.logo_url ?? null,
      share_pct: Math.round(Number(s.share || 0) * 1000) / 10, is_you: !!s.is_you })),
    rivals: (d.rivals || []).filter((r: A) => !r.error).map((r: A) => ({ username: r.username, full_name: r.full_name ?? null, logo: r.logo_url ?? null,
      followers: num(r.followers), posts_per_week: num(r.posts_per_week), creators_count: num(r.creators_count),
      creators_per_month: num(r.creators_per_month), rehire_rate: num(r.rehire_rate), top_posts: (r.top_posts || []).map(topPost) })),
    their_creators: (d.their_creators || []).map((c: A) => ({ id: c.profile_id || c.username, username: c.username, full_name: c.full_name ?? null,
      avatar: c.avatar_url ?? null, followers: num(c.followers), brands: c.works_with || [] })),
    gaps: (d.gaps || []).map((g: A) => (typeof g === 'string' ? g : g.line)).filter(Boolean),
    updated_at: set?.built_at ?? null,
    month_label: set?.built_at ? new Date(set.built_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : null,
  }
  if (!set) return { state: 'none', job: null, ...base }
  if (set.status === 'ready') return { state: 'ready', job: null, ...base }
  const failed = set.status === 'failed'
  const steps = (set.steps || []).map((s: A) => ({
    label: s.label, log: s.label, meta: s.state === 'done' ? 'done' : null,
    state: s.state === 'done' ? 'done' as const : s.state === 'active' ? (failed ? 'failed' as const : 'running' as const) : 'pending' as const,
  }))
  return { state: 'building', job: { state: failed ? 'failed' : 'running', steps }, ...base }
}

/* ── Content Planner ──────────────────────────────────────────────────── */

export function planItem(i: A): PlanItem {
  return { id: i.id, date: String(i.date || '').slice(0, 10), time: i.time ?? null, type: ctype(i.type), title: i.title,
           caption: i.caption ?? null, why: i.why ?? null, status: (i.status || 'draft') as PlanItemStatus }
}

export function planner(items: A, plans: A): PlannerResponse {
  const p = (plans?.items || [])[0]
  return {
    plan: p ? { id: p.id, period: p.period as PlanPeriod, start: String(p.start || '').slice(0, 10), end: p.end ? String(p.end).slice(0, 10) : null } : null,
    items: (items?.items || []).map(planItem),
  }
}

/* ── Creator Match ────────────────────────────────────────────────────── */

const GOAL: Record<string, string> = { Awareness: 'awareness', Sales: 'sales', 'Content for our page': 'content', 'A launch': 'launch', Footfall: 'footfall', Engagement: 'engagement' }
const BAND: Record<string, string> = { 'Under ⃃5K': 'under_5k', '⃃5K to ⃃20K': '5k_20k', '⃃20K to ⃃50K': '20k_50k', 'Over ⃃50K': '50k_plus' }

export function matchQuery(q: MatchQuery): Record<string, unknown> {
  return {
    goal: GOAL[q.goal] || 'awareness', budget_band: BAND[q.budget_band] || '5k_20k',
    location: q.location === 'All UAE' ? 'UAE' : q.location || null, niche: q.niche?.trim() || null,
    from_mentions: !!q.from_mentions, from_competitor: q.from_competitor || null,
  }
}

export function matchResult(r: A): MatchResult {
  return {
    id: r.profile_id || r.imd_id || r.username, username: r.username, full_name: r.full_name ?? null, avatar: r.avatar_url ?? null,
    followers: num(r.followers), location: r.location ?? null, niche: (r.categories || [])[0] ?? null, score: Number(r.score || 0),
    reasons: r.reasons || [], sell_price_cents: r.price?.from_cents ?? null,
  }
}

/* ── Briefs ───────────────────────────────────────────────────────────── */

export function briefSummary(b: A): BriefSummary {
  return { id: b.id, title: b.title, status: b.status as BriefStatus, updated_at: b.submitted_at || b.created_at || null,
           creators: num(b.creators_count), posts: num(b.plan_items_count) }
}

/** The editor's fields live in the brief constructor's answers (brand_briefs.answers). */
export function brief(d: A): Brief {
  const b = d.brief || d
  const a = b.answers || {}
  return {
    id: b.id, title: (a.campaign?.name || '').trim() || b.title || 'Untitled brief', status: b.status as BriefStatus,
    updated_at: b.submitted_at || b.created_at || null, creators: (b.creators || []).length, posts: (b.plan_items || []).length,
    objective: a.campaign?.background || (a.campaign?.objectives || []).join(', ') || null,
    audience: a.audience?.notes || null,
    key_messages: lines(a.campaign?.key_messages),
    deliverables: (a.deliverables || []).map((x: A) => ({ type: ctype(x.format), count: Number(x.quantity || 1) })),
    timeline: a.timeline?.key_dates || [a.timeline?.live_from, a.timeline?.live_to].filter(Boolean).join(' to ') || null,
    budget_band: a.compensation?.budget_notes || (a.compensation?.budget_aed ? `⃃${Number(a.compensation.budget_aed).toLocaleString('en')}` : null),
    dos: lines(a.content?.dos), donts: lines(a.content?.donts),
    creators_list: (b.creators || []).map((c: A) => ({ id: c.profile_id, username: c.username, avatar: c.avatar_url ?? null })),
    plan_items: (b.plan_items || []).map((p: A) => ({ id: p.id, title: p.title, date: String(p.date || '').slice(0, 10), type: ctype(p.type) })),
    answers: a,
  }
}

export function briefAnswers(form: Partial<Brief>): Record<string, unknown> {
  const a: A = JSON.parse(JSON.stringify(form.answers || {}))
  const sect = (k: string) => (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? a[k] : (a[k] = {}))
  // Only touch a key the brand filled here or that already holds something.
  const put = (k: string, f: string, v: string | undefined) => { if (v === undefined) return; if (!v && !(a[k] && a[k][f])) return; sect(k)[f] = v }
  put('campaign', 'name', form.title)
  put('campaign', 'background', form.objective === undefined ? undefined : form.objective || '')
  put('campaign', 'key_messages', form.key_messages === undefined ? undefined : (form.key_messages || []).join(String.fromCharCode(10)))
  put('audience', 'notes', form.audience === undefined ? undefined : form.audience || '')
  if (form.deliverables !== undefined) {
    a.deliverables = (form.deliverables || []).map((x) => ({ platform: 'instagram', format: String(x.type).toLowerCase().replace(/s$/, ''), quantity: Number(x.count || 1) }))
    if (a.deliverables.length && !a.platforms) a.platforms = ['instagram']
  }
  put('timeline', 'key_dates', form.timeline === undefined ? undefined : form.timeline || '')
  put('compensation', 'budget_notes', form.budget_band === undefined ? undefined : form.budget_band || '')
  put('content', 'dos', form.dos === undefined ? undefined : (form.dos || []).join(String.fromCharCode(10)))
  put('content', 'donts', form.donts === undefined ? undefined : (form.donts || []).join(String.fromCharCode(10)))
  return a
}

/* ── Upsell ───────────────────────────────────────────────────────────── */

export const UPSELL: Record<UpsellMoment, string> = {
  pricing_request: 'pricing_request', competitor_gap: 'competitor_gap', planner: 'planner_produce', mentions: 'mentions_repay',
  credits: 'credits_low', sidebar_brief: 'submit_brief', account_collabs: 'pricing_request',
}

/* ── Billing ──────────────────────────────────────────────────────────── */

const STATUS: Record<string, SsBilling['plan']['status']> = { active: 'active', trialing: 'trialing', past_due: 'past_due', unpaid: 'past_due',
  incomplete: 'past_due', canceled: 'canceled', incomplete_expired: 'canceled' }

export function billing(s: A, ledger: A): SsBilling {
  const p = s.plan || {}
  const pm = s.payment_method
  return {
    plan: { key: p.tier, label: p.name, status: p.tier === 'free' ? 'free' : STATUS[p.status] || 'active', interval: p.interval ?? null,
            price_cents: p.price_aed != null ? Number(p.price_aed) * 100 : null, renews_at: p.renews_at ?? null, cancel_at_period_end: !!p.cancel_at_period_end },
    credits: { balance: Number(s.credits?.balance || 0), included_month: Number(s.credits?.plan_allowance || 0), next_charge: Number(s.credits?.next_monthly_charge || 0) },
    usage: (s.usage_by_module || []).map((u: A) => ({ module: u.module, label: u.label, credits: Number(u.credits || 0) })),
    ledger: (ledger?.items || []).map((l: A) => ({ id: String(l.id), at: l.created_at, action: l.action || l.type, label: l.description || l.action || l.type, credits: Number(l.amount || 0) })),
    plans: (s.plans || []).map((x: A) => ({ key: x.tier, label: x.name, monthly_cents: Number(x.monthly_aed || 0) * 100, annual_cents: Number(x.annual_aed || 0) * 100,
      credits_month: Number(x.credits || 0), current: !!x.current })),
    topups: (s.topups || []).map((t: A) => ({ key: t.id, credits: Number(t.credits), price_cents: Number(t.price_aed) * 100 })),
    payment_method: pm ? { brand: String(pm.brand || 'Card').replace(/^\w/, (c: string) => c.toUpperCase()), last4: pm.last4,
      exp: pm.exp_month ? `${String(pm.exp_month).padStart(2, '0')}/${String(pm.exp_year).slice(-2)}` : '' } : null,
    can_manage_card: !!s.has_stripe_customer,
    needs_plan: !!s.needs_plan,
  }
}
