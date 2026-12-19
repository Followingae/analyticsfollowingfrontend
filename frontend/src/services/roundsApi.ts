/**
 * Sourcing rounds: sent by business development, approved by a founder, then opened for
 * talent. The server decides which of the two a send is (services/round_requests.py).
 */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'
import type { AreaBrief } from '@/services/imdListsApi'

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
  send: (body: { deal_id?: string | null; team_id?: string | null; brief: AreaBrief; due_at: string | null }) =>
    call<SentRound>(BASE, 'POST', body),
  edit: (id: string, body: { brief: AreaBrief; due_at: string | null }) =>
    call<RoundRequest>(`${BASE}/${id}`, 'PATCH', body),
  approve: (id: string) => call<SentRound>(`${BASE}/${id}/approve`, 'POST'),
  reject: (id: string, reason: string) => call<unknown>(`${BASE}/${id}/reject`, 'POST', { reason }),
  withdraw: (id: string) => call<unknown>(`${BASE}/${id}/withdraw`, 'POST'),
}
