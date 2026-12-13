/**
 * Briefs depth (contract v2): the status board, the AI draft job, one brief in full (sections with
 * completeness, quote at sell prices, versions, comments, timeline), per-section AI fill, accept.
 */
import { ssRaw } from './ssApi'

export type Stage = 'draft' | 'sent' | 'quote_ready' | 'approved' | 'live' | 'done'
export const STAGES: Stage[] = ['draft', 'sent', 'quote_ready', 'approved', 'live', 'done']
export const STAGE_LABEL: Record<Stage, string> = { draft: 'Draft', sent: 'Sent', quote_ready: 'Quote ready', approved: 'Approved', live: 'Live', done: 'Done' }
export const STAGE_LINE: Record<Stage, string> = {
  draft: 'Yours to finish and send', sent: 'Our team is pricing it, within 24 hours', quote_ready: 'Read the quote and accept',
  approved: 'We are booking the creators', live: 'Posts are going out', done: 'Finished, report ready',
}
export interface BoardItem { id: string; title: string; status: string; stage: Stage; created_at: string; submitted_at: string | null; creators_count: number; plan_items_count: number }
export interface Board { board: Record<Stage, BoardItem[]>; counts: Record<Stage, number>; order: string[] }

export type SectionKey = 'objective' | 'audience' | 'deliverables' | 'creators' | 'timeline' | 'budget' | 'dos_donts' | 'assets'
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Section { key: SectionKey; label: string; complete: boolean; data: Record<string, any> }
export interface QuoteRow { profile_id: string; username: string; avatar: string | null; deliverable: string; qty: number; unit_label: string; total_label: string; total_cents: number }
export interface BriefComment { id: string; author: string; text: string; at: string }
export interface BriefDeepT {
  brief: { id: string; title: string; status: string; stage: Stage; answers: Record<string, any>; gaps?: unknown; created_at: string; submitted_at: string | null; token?: string | null
    plan_items: { id: string; date: string; time: string | null; type: string; title: string }[]; creators: { profile_id: string; username: string; avatar_url: string | null }[] }
  sections: Section[]; completeness_pct: number; versions_count: number
  quote: { rows: QuoteRow[]; total_cents: number; total_label: string; proposal_id: string } | null
  timeline: { at: string; event: string }[]; nav: { prev: string | null; next: string | null }; comments: BriefComment[]
}
export interface Version { n: number; who: string | null; note: string | null; at: string; completeness_pct: number }

const J = (body: unknown) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
export const briefsApi = {
  board: () => ssRaw('/ss/briefs/board') as Promise<Board>,
  draft: (b: { plan_item_ids?: string[]; profile_ids?: string[]; note?: string }) => ssRaw('/ss/briefs/draft', J(b)) as Promise<{ job_id: string; cost?: number }>,
  get: (id: string) => ssRaw(`/ss/briefs/${id}`) as Promise<BriefDeepT>,
  fill: (id: string, key: SectionKey, note?: string) => ssRaw(`/ss/briefs/${id}/sections/${key}/fill`, J({ note: note || null })) as Promise<{ job_id: string }>,
  versions: (id: string) => ssRaw(`/ss/briefs/${id}/versions`) as Promise<{ items: Version[] }>,
  version: (id: string, n: number) => ssRaw(`/ss/briefs/${id}/versions/${n}`) as Promise<Version & { sections: Section[] }>,
  comment: (id: string, text: string) => ssRaw(`/ss/briefs/${id}/comments`, J({ text })) as Promise<{ items: BriefComment[] }>,
  accept: (id: string) => ssRaw(`/ss/briefs/${id}/accept`, J({})) as Promise<BriefDeepT>,
}
export const briefHref = (id: string) => `/briefs/${encodeURIComponent(id)}`
