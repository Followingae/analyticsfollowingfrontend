/**
 * Sourcing rounds: sent by business development, approved by a founder, then opened for
 * talent. The server decides which of the two a send is (services/round_requests.py).
 */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'
import type { AreaBrief, RoundMatches } from '@/services/imdListsApi'

export interface RoundRequest {
  id: string
  deal_id: string | null
  team_id: string | null
  brand_name: string
  name: string
  brief: AreaBrief
  due_at: string | null
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn'
  decision_note: string | null
  requested_by_email: string | null
  created_at: string
  /** The brief as label and answer, worded once on the server for the screen and the email. */
  rows: [string, string][]
  gaps: string[]
}

export interface SentRound {
  status: 'pending' | 'approved'
  /** The roster, when it opened straight away. */
  id: string | null
  request_id: string
  name: string
  brand: string
}

/** What was pasted or attached, read into a brief. Nothing is saved or sent by reading it. */
export interface BriefDraft {
  brief: AreaBrief
  due_at: string | null
  /** Filled from something ambiguous, so a person checks them. */
  unsure: string[]
  creator_cost_left_out: boolean
  /** A Google Doc link that only its owner can open. */
  private_doc: boolean
}

const BASE = `${API_CONFIG.BASE_URL}/api/v1/admin/round-requests`

async function call<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetchWithAuth(url, {
    method, headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.detail || 'That did not work')
  return json.data as T
}

export const roundsApi = {
  list: () => call<{ requests: RoundRequest[]; can_approve: boolean }>(BASE),
  send: (body: { deal_id?: string | null; team_id?: string | null; brief: AreaBrief; due_at: string | null; replaces?: string }) =>
    call<SentRound>(BASE, 'POST', body),
  edit: (id: string, body: { brief: AreaBrief; due_at: string | null }) =>
    call<RoundRequest>(`${BASE}/${id}`, 'PATCH', body),
  /** With what the founder changed on the screen, saved in the same step. */
  approve: (id: string, body: { brief: AreaBrief; due_at: string | null }) =>
    call<SentRound>(`${BASE}/${id}/approve`, 'POST', body),
  matches: (id: string, q: { ai?: boolean; limit?: number } = {}) =>
    call<RoundMatches>(`${BASE}/${id}/matches?limit=${q.limit ?? 40}${q.ai ? '&ai=true' : ''}`),
  draft: async (text: string, files: File[], brand?: string): Promise<BriefDraft> => {
    const form = new FormData()
    form.append('text', text)
    if (brand) form.append('brand', brand)
    files.forEach((f) => form.append('files', f))
    const res = await fetchWithAuth(`${BASE}/draft`, { method: 'POST', body: form })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(json?.detail || 'That could not be read just now. Fill it in by hand.')
    return json.data as BriefDraft
  },
  reject: (id: string, reason: string) => call<unknown>(`${BASE}/${id}/reject`, 'POST', { reason }),
  withdraw: (id: string) => call<unknown>(`${BASE}/${id}/withdraw`, 'POST'),
}
