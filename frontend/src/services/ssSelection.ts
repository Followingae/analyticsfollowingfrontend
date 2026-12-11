/**
 * The selection tray and pricing requests (contract v2). The tray lives on the server, so it
 * survives navigation and devices; every mutation returns the whole tray {items, count}.
 * Prices are SELL prices only, as plain numbers for the UI to put after the Dirham sign.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ssRaw } from './ssApi'

export type SelectionSource = 'match' | 'competitor' | 'mention' | 'creator' | 'planner' | 'account'
export interface SelectedCreator {
  profile_id: string; username: string | null; full_name: string | null; avatar: string | null
  followers: number | null; source: SelectionSource | null; added_at: string | null
}
export interface Tray { items: SelectedCreator[]; count: number }

export type Deliverable = 'reel' | 'story' | 'post' | 'carousel'
export type Usage = 'none' | 'organic_30d' | 'paid_90d'
export const USAGE_LABEL: Record<Usage, string> = { none: 'No reuse', organic_30d: 'Our page, 30 days', paid_90d: 'Paid ads, 90 days' }
export const USAGE_SHORT: Record<Usage, string> = { none: 'No reuse', organic_30d: 'Our page', paid_90d: 'Paid ads' }
export const USAGE_HINT: Record<Usage, string> = { none: 'The creator posts; you do not repost.', organic_30d: 'Repost on your own page for 30 days.', paid_90d: 'Run it as a paid ad for 90 days.' }
export interface PricingLine {
  profile_id: string; deliverables: Partial<Record<Deliverable, number>>; month?: string | null; dates?: string | null
  usage_rights?: Usage; notes?: string | null
}
export type PricingStatus = 'sent' | 'in_progress' | 'quote_ready' | 'accepted' | 'declined'
export const PRICING_STEPS: { key: PricingStatus; label: string }[] = [
  { key: 'sent', label: 'Sent' }, { key: 'in_progress', label: 'Our team is on it' }, { key: 'quote_ready', label: 'Quote ready' }, { key: 'accepted', label: 'Accepted' },
]
export interface PricingSummary { id: string; status: PricingStatus; created_at: string; expected_by: string; creators_count: number }
export interface QuoteRow {
  profile_id: string; username: string | null; avatar: string | null; deliverable: string; qty: number
  unit_sell_cents: number; unit_label: string; total_cents: number; total_label: string
}
export interface PricingDetail {
  id: string; status: PricingStatus; created_at: string; accepted_at: string | null; declined_at: string | null; decline_reason: string | null
  expected_by: string; expected_reply_hours: number; note: string | null
  items: (PricingLine & { username: string | null; avatar: string | null; followers: number | null })[]
  quote: { rows: QuoteRow[]; total_cents: number; total_label: string; proposal_id: string } | null
  booking: { state: string; line: string } | null; can_accept: boolean; can_decline: boolean
  timeline: { at: string; event: string }[]
}

/** U+20C3, the UAE Dirham sign, before a plain number. Never the word. */
export const dirham = (label: string | number) => `⃃${typeof label === 'number' ? label.toLocaleString('en-US') : label}`

const json = (method: string, body?: unknown) => ({ method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })

export const selectionApi = {
  get: () => ssRaw('/ss/selection') as Promise<Tray>,
  add: (profile_ids: string[], source: SelectionSource) => ssRaw('/ss/selection', json('POST', { profile_ids, source })) as Promise<Tray>,
  remove: (profile_id: string) => ssRaw(`/ss/selection/${profile_id}`, json('DELETE')) as Promise<Tray>,
  clear: () => ssRaw('/ss/selection', json('DELETE')) as Promise<Tray>,
}
export const pricingApi = {
  create: (items: PricingLine[], note?: string) => ssRaw('/ss/pricing-requests', json('POST', { items, note })) as Promise<{ id: string; status: PricingStatus; expected_by: string; expected_reply_hours: number; count: number }>,
  list: () => ssRaw('/ss/pricing-requests') as Promise<{ items: PricingSummary[] }>,
  get: (id: string) => ssRaw(`/ss/pricing-requests/${id}`) as Promise<PricingDetail>,
  accept: (id: string) => ssRaw(`/ss/pricing-requests/${id}/accept`, json('POST')) as Promise<PricingDetail>,
  decline: (id: string, reason?: string) => ssRaw(`/ss/pricing-requests/${id}/decline`, json('POST', { reason })) as Promise<PricingDetail>,
}

export const TRAY_KEY = ['ss', 'selection']

export function useTray() {
  return useQuery({ queryKey: TRAY_KEY, queryFn: selectionApi.get, staleTime: 30_000 })
}

/** Add or remove one creator; the server's answer replaces the tray in the cache. */
export function useToggleSelect() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, on, source }: { id: string; on: boolean; source: SelectionSource }) => (on ? selectionApi.add([id], source) : selectionApi.remove(id)),
    onSuccess: (t) => qc.setQueryData(TRAY_KEY, t),
  })
}
