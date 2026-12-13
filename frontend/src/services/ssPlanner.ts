/**
 * Content Planner v2 (contract agreed with ss-backend, 11 Dec 2026): setup wizard defaults,
 * the generation job, the workspace items, health, slots, key dates, the editor and its comments.
 */
import { ssRaw } from './ssApi'

export type Period = 'month' | 'quarter' | 'year'
export type Format = 'reel' | 'carousel' | 'post' | 'story'
export type ItemStatus = 'draft' | 'approved' | 'in_brief' | 'produced' | 'posted'
export const STATUSES: ItemStatus[] = ['draft', 'approved', 'in_brief', 'produced', 'posted']
export const STATUS_LABEL: Record<ItemStatus, string> = { draft: 'Draft', approved: 'Approved', in_brief: 'In brief', produced: 'Produced', posted: 'Posted' }
export const GOALS = ['awareness', 'launches', 'footfall', 'sales', 'community'] as const
export type Goal = typeof GOALS[number]

export interface KeyDate { date: string; name: string; kind: string; approx: boolean; countries?: string[] }
export interface Finding { id: string; kind: 'category' | 'product' | 'offer' | 'launch'; name: string; detail: string; evidence: string }
export interface Detected {
  source: 'instagram' | 'website' | null; handle?: string | null; website?: string | null; summary?: string
  findings: Finding[]; audience: string[]; gaps: ('offers' | 'launches' | 'audience')[]; needs_website: boolean
}
export const COUNTRY_CODES: [string, string][] = [['AE', 'UAE'], ['SA', 'Saudi Arabia'], ['QA', 'Qatar'], ['KW', 'Kuwait'], ['BH', 'Bahrain'], ['OM', 'Oman']]
export interface SetupDefaults {
  period: Period; start: string; end: string; cost: number; costs: Record<Period, number>
  key_dates: KeyDate[]; cadence_best: Record<Format, number>; best_line: string | null; goals: Goal[]; tones: string[]
  what_worked?: WhatWorked | null; connected?: boolean
}
export interface WhatWorked {
  top_posts: { shortcode: string; type: Format; theme: string | null; caption: string; er_pct: number | null; thumb: string | null }[]
  formats: { type: Format; n: number; avg_er: number | null }[]
  lifts: { label: string; lift_pct: number }[]
  themes?: string[] | null
}
/** What a strategist asks before planning; persisted with the plan as setup.brief. */
export interface Brief {
  products: string; launches: string; offers: string
  audience: string; countries: string[]
  avoid: string
  worked: string[]; worked_formats: Format[]
  budget: 'none' | 'under_10k' | '10k_50k' | 'over_50k' | ''
}
export const EMPTY_BRIEF: Brief = { products: '', launches: '', offers: '', audience: '', countries: ['UAE'], avoid: '', worked: [], worked_formats: [], budget: '' }
export interface Setup {
  period: Period; start: string; goals: Goal[]; key_dates: { date: string; name: string; own?: boolean }[]
  cadence: Partial<Record<Format, number>>
  voice: { tones: string[]; languages: string; must_say: string; never_say: string; products: string; inspiration?: string }
  collab_slots: number; creator_ids: string[]
  brief: Brief
}
export interface Predicted { metric: 'views' | 'engagement'; value: number; low: number; high: number; basis?: string }
export interface Thumb { url: string; shortcode: string; w: number; h: number; er_pct: number | null; posted?: boolean }
export interface PlanItemV2 {
  id: string; plan_id: string; date: string; time: string; type: Format; title: string; caption: string; caption_chars: number
  why: string; status: ItemStatus; brief_id: string | null; hashtags: string[]
  creator: { profile_id: string; username: string; avatar: string | null; followers: number | null } | null
  collab_slot: boolean; assets: { url: string; name?: string }[]; predicted: Predicted | null
  posted_shortcode: string | null; actual: { views?: number; engagement?: number } | null
  comments_count: number; updated_at: string | null
  thumb: Thumb | null; duration_s: number | null; slot_score: number | null; week_start: string
  key_date?: string | null
  hook?: string | null; creator_need?: string | null; locked?: boolean; source?: 'ai' | 'team'
}
export interface ItemsResponse {
  items: PlanItemV2[]; counts: Record<Format, number>; by_status: Record<ItemStatus, number>; board: Record<ItemStatus, PlanItemV2[]>
  swap?: { cost: number; free: boolean; free_until: string | null } | null
}
export interface Health {
  plan_id: string; score: number
  format_mix: { plan: Record<string, number>; works: Record<string, number> | null }
  cadence: { plan_per_week: number; target: number | null }
  gaps: { from: string; to: string; days: number }[]; items: number
}
export interface Slot { date: string; time: string; format: Format; reason: string; slot_score: number | null; key_date: string | null }
export interface Comment { id: string; author: string; text: string; at: string }
export interface Change { at: string; who: string; what: string }
/** A drafted post as it streams out of the job (partial items, append-only, stable pid). */
export interface DraftPartial {
  pid: string; kind: 'plan_item'; date: string; time: string; type: Format; title: string; caption: string; hashtags: string[]
  why: string; key_date: string | null; collab_slot: boolean | null; predicted: Predicted | null; week_start: string
}
export interface PlanJobResult { plan_id: string; items_count: number; from: string; to: string; health: Health }

const qs = (o: Record<string, string | undefined | null>) => {
  const q = new URLSearchParams(); for (const [k, v] of Object.entries(o)) if (v) q.set(k, v)
  const s = q.toString(); return s ? `?${s}` : ''
}
const json = (method: string, body?: unknown) => ({ method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })

export interface ReportRow {
  id: string; date: string; type: Format; title: string; shortcode: string | null; predicted: Predicted | null
  actual: { views?: number; engagement?: number } | null; actual_value: number | null; vs_predicted_pct: number | null
  result: 'above' | 'within' | 'below' | null
}
export interface PlanReportData {
  plan_id: string; posted: number; planned: number; on_or_above_forecast: number; items: ReportRow[]
  totals: { predicted: number | null; actual: number | null }
}

export const plannerApi = {
  defaults: (period: Period, start?: string) => ssRaw(`/ss/planner/setup-defaults${qs({ period, start })}`) as Promise<SetupDefaults>,
  /* The server joins languages and products as lists, so send lists, never the typed strings. */
  start: (s: Setup) => ssRaw('/ss/planner/jobs', json('POST', { ...s, voice: { ...s.voice,
    languages: s.voice.languages === 'Both' ? ['English', 'Arabic'] : [s.voice.languages].filter(Boolean),
    products: [s.voice.products, s.brief.products].join(',').split(',').map((x) => x.trim()).filter(Boolean) } })) as Promise<{ job_id: string; cost: number }>,
  items: (p: { from?: string; to?: string; plan_id?: string } = {}) => ssRaw(`/ss/planner/items${qs(p)}`) as Promise<ItemsResponse>,
  health: (plan_id?: string) => ssRaw(`/ss/planner/health${qs({ plan_id })}`) as Promise<Health>,
  slots: (from: string, to: string) => ssRaw(`/ss/planner/slots${qs({ from, to })}`) as Promise<{ items: Slot[]; basis: string }>,
  keyDates: (from: string, to: string, countries?: string[]) => ssRaw(`/ss/planner/key-dates${qs({ from, to, countries: countries?.join(',') })}`) as Promise<{ items: KeyDate[]; note?: string }>,
  detect: (website?: string) => ssRaw('/ss/planner/detect', json('POST', { website: website || undefined })) as Promise<Detected>,
  item: (id: string) => ssRaw(`/ss/planner/items/${id}`) as Promise<PlanItemV2>,
  patch: (id: string, body: Partial<Pick<PlanItemV2, 'date' | 'time' | 'type' | 'title' | 'caption' | 'hashtags' | 'status'>> & { creator_profile_id?: string | null }) =>
    ssRaw(`/ss/planner/items/${id}`, json('PATCH', body)) as Promise<{ item: PlanItemV2 }>,
  comments: (id: string) => ssRaw(`/ss/planner/items/${id}/comments`) as Promise<{ items: Comment[] }>,
  comment: (id: string, text: string) => ssRaw(`/ss/planner/items/${id}/comments`, json('POST', { text })) as Promise<{ items: Comment[] }>,
  regenerate: (id: string) => ssRaw(`/ss/planner/items/${id}/regenerate`, json('POST')) as Promise<{ items: PlanItemV2[] }>,
  regenerateWeek: (plan_id: string, week_start: string, note?: string) => ssRaw('/ss/planner/regenerate-week', json('POST', { plan_id, week_start, note: note || undefined })) as Promise<{ items: PlanItemV2[] }>,
  add: (b: { plan_id: string; date: string; time?: string; type: Format; title: string; caption?: string; hook?: string }) =>
    ssRaw('/ss/planner/items', json('POST', b)) as Promise<{ item: PlanItemV2 }>,
  remove: (id: string) => ssRaw(`/ss/planner/items/${id}`, json('DELETE')) as Promise<{ deleted: string }>,
  lock: (id: string, locked: boolean) => ssRaw(`/ss/planner/items/${id}`, json('PATCH', { locked })) as Promise<{ item: PlanItemV2 }>,
  rebuild: (plan_id: string, b: { goals?: Goal[]; brief?: Partial<Brief>; note?: string }) =>
    ssRaw(`/ss/planner/${plan_id}/rebuild`, json('POST', b)) as Promise<{ items: PlanItemV2[]; rewritten: number; kept: number }>,
  changes: (plan_id: string) => ssRaw(`/ss/planner/${plan_id}/changes`) as Promise<{ items: Change[] }>,
  report: (plan_id: string) => ssRaw(`/ss/planner/${plan_id}/report`) as Promise<PlanReportData>,
  csvPath: (plan_id?: string) => `/ss/planner/items.csv${qs({ plan_id })}`,
}

/* ── dates (Dubai calendar days, as YYYY-MM-DD strings) ─────────────────── */
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d) }
/** Weeks start on Monday, as the backend's week_start does. */
export const weekStart = (s: string) => { const d = parse(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return ymd(d) }
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const fmtShort = (s: string) => parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const FORMAT_PLURAL: Record<Format, string> = { reel: 'Reels', carousel: 'Carousels', post: 'Posts', story: 'Stories' }
export const FORMAT_LABEL: Record<Format, string> = { reel: 'Reel', carousel: 'Carousel', post: 'Post', story: 'Story' }
