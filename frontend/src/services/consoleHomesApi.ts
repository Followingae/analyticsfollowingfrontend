/** Four read-only homes (calendar, castings, business, receivables) and the script jobs as buttons. */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'

const HOMES = `${API_CONFIG.BASE_URL}/api/v1/admin/homes`
const TOOLS = `${API_CONFIG.BASE_URL}/api/v1/admin/console-tools`

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetchWithAuth(url, init)
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.detail || 'That did not work')
  return json.data as T
}
const post = (v: unknown): RequestInit => ({
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v),
})

export type CalendarKind = 'visit_slot' | 'visit' | 'campaign_start' | 'campaign_end' | 'content_due' | 'meeting'
export type CalendarEvent = {
  kind: CalendarKind; at: string; ends_at?: string; title: string; campaign?: string
  campaign_id?: string; creator?: string | null; place?: string | null; note?: string | null
  capacity?: number | null; booked?: number; href?: string
}
export type Casting = {
  id: string; list_id: string; list_name: string | null; title: string; code: string
  status: 'draft' | 'live' | 'closed'; location: string | null; dates: string | null; comp_mode: string
  created_at: string; last_activity: string | null
  applicants: number; talking: number; answered: number; with_team: number; declined: number
}
export type Business = {
  pipeline: { stage: string; label: string; deals: number; value_aed: number | null; without_a_budget: number }[]
  open_deals: number; open_value_aed: number
  last_90_days: {
    won: number; won_value_aed: number | null; lost: number; proposals_sent: number
    proposals_confirmed: number; confirmed_value_aed: number | null; invoiced_aed: number | null
  }
  this_month: { invoiced_aed: number | null; collected_aed: number | null }
  outstanding_aed: number | null; overdue_aed: number | null
  recent_wins: { title: string; brand: string; value_aed: number | null; closed_at: string | null }[]
}
export type Receivable = {
  id: string; team_id: string; client: string; campaign_id: string | null; campaign: string | null
  invoice_type: string; label: string | null; amount_aed: number; paid_aed: number; owed_aed: number
  status: string; due_date: string | null; days_overdue: number; created_at: string
  has_file: boolean; has_link: boolean
}
export type Receivables = {
  invoices: Receivable[]; total_owed_aed: number
  buckets: { not_due: number; '1_30': number; '31_60': number; over_60: number; no_due_date: number }
}
export type QueueItem = { id: string; kind: string; when_label: string | null; campaign: string; name: string | null; handle: string | null }
export type AgentQueue = {
  enabled: boolean; awake: boolean; templates: { visit: boolean; welcome: boolean }
  sendable: QueueItem[]; held: QueueItem[]
}

export const consoleHomesApi = {
  calendar: (start?: string, days = 42) =>
    call<{ start: string; end: string; events: CalendarEvent[] }>(
      `${HOMES}/calendar?days=${days}${start ? `&start=${start}` : ''}`),
  castings: () => call<{ castings: Casting[] }>(`${HOMES}/castings`),
  business: () => call<Business>(`${HOMES}/business`),
  receivables: () => call<Receivables>(`${HOMES}/receivables`),
}

export const consoleToolsApi = {
  flags: () => call<{ leadership: boolean; logins: boolean }>(`${TOOLS}/flags`),
  brandLogin: (b: { team_id: string; email: string; full_name: string; password: string }) =>
    call<{ email: string; client: string }>(`${TOOLS}/logins/brand`, post(b)),
  staffLogin: (b: { email: string; full_name: string; staff_role: string; password: string }) =>
    call<{ email: string; staff_role: string }>(`${TOOLS}/logins/staff`, post(b)),
  staffEmailPreview: (b: { email: string; full_name: string; password: string }) =>
    call<{ to: string; cc: string[]; subject: string; html: string }>(`${TOOLS}/logins/staff/email/preview`, post(b)),
  staffEmailSend: (b: { email: string; full_name: string; password: string }) =>
    call<{ to: string }>(`${TOOLS}/logins/staff/email/send`, post(b)),
  agentQueue: () => call<AgentQueue>(`${TOOLS}/automations/queue`),
  sendQueued: (expected_ids: string[]) =>
    call<{ sent: number }>(`${TOOLS}/automations/send-queued`, post({ expected_ids })),
}

/** A strong one-time password that passes the server's rules. */
export function makePassword(): string {
  const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '!@#$%*?']
  const pick = (s: string) => s[crypto.getRandomValues(new Uint32Array(1))[0] % s.length]
  const chars = sets.map(pick)
  const all = sets.join('')
  for (let i = 0; i < 10; i++) chars.push(pick(all))
  return chars.sort(() => (crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? 1 : -1)).join('')
}

export const aedText = (n: number | null | undefined) =>
  n == null ? '-' : `AED ${Math.round(n).toLocaleString('en-US')}`
