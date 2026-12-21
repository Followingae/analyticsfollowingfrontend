/** The Marketing page and business development's outreach desk. */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'

const BASE = `${API_CONFIG.BASE_URL}/api/v1/admin/marketing`
const DESK = `${API_CONFIG.BASE_URL}/api/v1/admin/outreach`

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message) }
}
async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetchWithAuth(url, init)
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(typeof json?.detail === 'string' ? json.detail : 'That did not work. Try again.', res.status)
  return json.data as T
}
const send = (v: unknown, method = 'POST', signal?: AbortSignal): RequestInit => ({
  method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v), signal,
})
const file = (f: File): RequestInit => { const b = new FormData(); b.append('file', f); return { method: 'POST', body: b } }

export type Point = [string, string, string, (string | null)?]
export type Tile = { show: string; title: string; line: string; big: string; img: string; icon: string; bars: [string, number, string][]; tone: string }
export type Content = {
  template: string; img: string; sec: string[]; points: Point[]; subjects: string[]; subject_i: number
  lead: string; cover: string; headline: string; intro: string; text: string; quote: string; button: string
  note: string; preview: string; url: string; sign: string; offer_code: string; offer_line: string
  dates: string[][]; soon: string[]; reads: string[][]; lang: 'en' | 'ar'
  layout: string; alt: string[]; cards: string[][]; cards_title: string; cards_as: string; shot: string[]; prices: string[][]
  charts: { title: string; line: string; bars: [string, number, string][] }[]
  tiles: Tile[]; tiles_mix: number
  /** What each industry reads instead. Anything missing comes from the general email. */
  by: Record<string, Partial<Content>>
}
export type Article = { id: string; about: string; title: string; excerpt: string; pic: string; parts: ArticleParts; status: 'draft' | 'live'; url: string }
export type ArticleParts = { lead: string; steps: string[][]; copy_title: string; copy: string }
export type Industry = { key: string; label: string; yes: number; pending: number }
export type Check = { ok: boolean; text: string }
export type Drawn = { content: Content; html: string; subject: string; preview: string; checks: Check[]; articles: Record<string, Article> }
export type Domain = { name: string; status: string; error?: string; records: { type: string; name: string; value: string; priority?: number | null; status?: string }[] }
export type Plan = 'starter' | 'growth' | 'pro'
export type BrandEmail = {
  brand: string; website: string; barter: boolean; to_email: string; to_name: string; content: Content; follow: Content[]
  photos: string[]; flags: string[]; about: string; picture: boolean
}
export type BrandSent = {
  id: string; brand: string | null; email: string; subject: string; sent_at: string; opened_at: string | null; clicked_at: string | null; bounced_at: string | null
  run_id: string | null; state: 'active' | 'held' | 'done' | 'stopped' | null; reason: string | null; step: number | null; next_at: string | null
}
export type Offer = {
  id: string; name: string; code: string; kind: 'percent' | 'amount' | 'bonus' | 'pack'; value: number; price_aed: number | null
  applies: 'plan' | 'topup' | 'both'; cap: number; ends_on: string | null; starts_on: string | null; plans: Plan[] | null; period: 'monthly' | 'annual' | null; soon: boolean; private_to: string | null; note: string | null
  used: number; sales_aed: number; credits_given: number; live: boolean; line: string; closed_at: string | null
}
export type Enquiry = {
  id: string; name: string | null; email: string; phone: string | null; company: string | null; website: string | null; message: string | null
  budget: string | null; timing: string | null; offering: string | null; page: string | null; created_at: string; deal_id: string | null
}
export type TodayData = {
  people: number; list: number; emails: number; enquiry_emails: number; held: number; enquiries_week: number; sent_week: number
  people_by: { label: string; n: number }[]; offers: Offer[]; next: { id: string; title: string; send_at: string; status: string } | null
  domain: Domain; first_contact_ready: boolean; paused: string | null; ai: boolean; enquiries: Enquiry[]; hold_companies: string[]
}
export type View = 'pending' | 'list' | 'clients' | 'deals' | 'no' | 'stopped' | string
export type Person = {
  id: string; email: string; name: string | null; title: string | null; company: string | null; website: string | null; industry: string | null
  city: string | null; source: string; source_label: string; note: string | null; state: 'pending' | 'yes' | 'no' | 'once'
  relation: 'client' | 'deal' | 'account' | 'unsure' | null; relation_name: string | null; override: 'allow' | 'out' | null
  created_at: string; unsubscribed_at: string | null; unsubscribed_why: string | null; sent: number; clicked: number; lane: 'warm' | 'cold'; segment: string | null
}
export type People = { people: Person[]; total: number; counts: Record<string, number>; sources: { key: string; label: string; n: number }[]; industries: Industry[] }
export type PersonState = 'sent' | 'opened' | 'clicked' | 'bounced' | 'spam' | 'failed' | 'next' | 'waiting' | 'left'
export type Progress = {
  total: number; sent: number; opened: number; clicked: number; bounced: number; failed: number; next: number; waiting: number; left: number
  first_at: string | null; last_at: string | null; next_at: string | null; closes_at: string | null; paused: string | null; testing: boolean
}
export type SentPerson = { email: string; company: string | null; name: string | null; state: PersonState; why: string | null; at: string | null }
export type QueueRow = {
  id: string; kind: 'campaign' | 'newsletter' | 'client' | 'funnel'; title: string; subject: string; to: string; reason: string | null
  status: 'draft' | 'approved' | 'sending' | 'sent' | 'stopped'; send_at: string | null; img: string; audience: string; contact_id: string | null; sent: number; made_by: string; versions: number; progress?: Progress | null
}
export type AudiencePreview = { count: number; sample: { email: string; company: string | null; name: string | null }[]; waiting_setup: number; industries: { key: string; label: string; n: number }[]; held: { why: string; n: number }[] }
export type Email = QueueRow & Drawn & { audience_preview: AudiencePreview | null; ab: { on?: boolean } | null; funnel: string | null }
export type Studio = {
  templates: { key: string; name: string; line: string; img: string; sec: string[]; content: Content }[]
  pictures: { key: string; label: string; url: string }[]; sections: Record<string, string>; icons: string[]
  links: { label: string; url: string }[]; groups: { key: string; label: string; n: number; by: Record<string, number> }[]; offers: Offer[]; ai: boolean
  layouts: Record<string, string>; tiles: Record<string, string>; industries: { key: string; label: string }[]; all_industries: Industry[]; stories: string[][]
}
export type Creator = { username: string; name: string; followers: string; avatar: string; why: string }
export type Funnel = {
  key: string; name: string; state: 'practice' | 'on' | 'paused'; practice_until: string; practice_done: boolean; start: [string, string]; gate: string; end: string
  steps: { kind: 'mail' | 'team'; wait: string; title: string; line: string; exit: string | null; email_id: string | null; approved: boolean; here: number }[]
  to_approve: number; in_it: number; sent: number; practised: number
}
export type Held = { id: string; funnel_name: string; reason: string; practice: boolean; contact_id: string; email: string; company: string | null }
export type Tomorrow = { id: string; funnel_name: string; what: string; next_at: string; practice: boolean; email: string; company: string | null }
export type Results = {
  total: { sent: number; opened: number; clicked: number; bounced: number; spam: number }
  sales: { from_email: number; email_aed: number; all: number; all_aed: number; brands: number }
  emails: { id: string; title: string; kind: string; at: string; sent: number; opened: number; clicked: number; bought: number; aed: number }[]
  sources: { label: string; people: number; yes: number; bought: number; aed: number }[]
  pages: { page: string; n: number }[]
  industries: { key: string; label: string; sent: number; opened: number; clicked: number; bought: number }[]
}
export type News = { id: string; who: string; title: string; line: string; source: string; url: string; published_on: string; hidden: boolean }
export type SaveBody = { content: Content; audience: string; send_at: string | null; ab: boolean; people?: Pick1[] }
/** One person picked for a one-off email. `stop` says why they cannot get it. */
export type Pick1 = { email: string; name: string | null; company: string | null; marketing: boolean; badge: string; client: boolean; stop: string | null; last_sent: string | null; known: boolean }
export type OneOffSent = { id: string; title: string; status: 'approved' | 'sending' | 'sent' | 'stopped'; at: string | null; people: number; sent: number; opened: number; clicked: number; trouble: string[] | null }
export type OneOff = { groups: { key: string; label: string; n: number }[]; lists: { name: string; emails: string[] }[]; sent: OneOffSent[] }

export const marketingApi = {
  today: () => call<TodayData>(`${BASE}/today`),
  domain: () => call<Domain>(`${BASE}/domain`, send({})),
  pause: (paused: boolean) => call(`${BASE}/pause`, send({ paused })),
  hold: (companies: string[]) => call(`${BASE}/hold`, send({ companies }, 'PUT')),
  toBizDev: (id: string) => call<{ deal_id: string }>(`${BASE}/enquiries/${id}/deal`, send({})),

  people: (view: View, source: string, q: string, offset: number, segment = '') =>
    call<People>(`${BASE}/people?${new URLSearchParams({ view, source, q, segment, offset: String(offset) })}`),
  decide: (ids: string[], state: 'yes' | 'no' | 'pending') => call<{ changed: number }>(`${BASE}/people/decide`, send({ ids, state })),
  decideAll: (source: string, state: 'yes' | 'no') => call<{ changed: number }>(`${BASE}/people/decide`, send({ source, state })),
  setIndustry: (ids: string[], industry: string) => call<{ changed: number }>(`${BASE}/people/industry`, send({ ids, industry })),
  match: (id: string, override: 'allow' | 'out' | null) => call(`${BASE}/people/${id}/match`, send({ override })),
  addPerson: (v: { email: string; name: string; company: string }) => call(`${BASE}/people`, send(v)),
  lusha: () => call<{ ready: boolean; used: number; limit: number; kinds: { key: string; label: string }[] }>(`${BASE}/lusha`),
  findPeople: (kind: string, count: number) => call<{ added: number; known: number; spent: number; used: number; limit: number; end: boolean; note: string | null }>(`${BASE}/lusha/find`, send({ kind, count })),
  importPeople: (f: File, source: 'lusha' | 'manual') => call<Record<string, number>>(`${BASE}/people/import?source=${source}`, file(f)),

  studio: () => call<Studio>(`${BASE}/studio`),
  render: (content: Content, brand: string, edit: boolean, segment: string, email_id?: string, signal?: AbortSignal) => call<Drawn>(`${BASE}/render`, send({ content, brand, edit, segment, email_id }, 'POST', signal)),
  versions: (content: Content, industries: string[]) => call<{ content: Content; flags: string[] }>(`${BASE}/versions`, send({ content, industries })),
  writeArticle: (content: Content, email_id?: string, story?: number) => call<{ flags: string[]; article: Article }>(`${BASE}/articles`, send({ content, email_id, story })),
  article: (id: string) => call<Article>(`${BASE}/articles/${id}`),
  saveArticle: (id: string, v: { title: string; excerpt: string; parts: ArticleParts; pic: string }) => call<Article>(`${BASE}/articles/${id}`, send(v, 'PUT')),
  publishArticle: (id: string, live: boolean) => call<Article>(`${BASE}/articles/${id}/publish`, send({ live })),
  write: (request: string, signal?: AbortSignal) => call<{ content: Content; flags: string[] }>(`${BASE}/write`, send({ request }, 'POST', signal)),
  rewrite: (content: Content, how: string, signal?: AbortSignal) => call<{ content: Content; flags: string[] }>(`${BASE}/write`, send({ content, how }, 'POST', signal)),
  ideas: () => call<string[]>(`${BASE}/ideas`, send({})),
  also: (content: Content, what: string) => call<{ text: string }>(`${BASE}/also`, send({ content, what })),
  addPicture: (f: File) => call<{ key: string; label: string; url: string }>(`${BASE}/pictures?label=${encodeURIComponent(f.name.replace(/\.[^.]+$/, '').slice(0, 40))}`, file(f)),
  creators: (q: string) => call<Creator[]>(`${BASE}/creators?q=${encodeURIComponent(q)}`),
  faces: (people: Creator[]) => call<Point[]>(`${BASE}/creators/faces`, send({ people })),
  test: (content: Content, brand: string, segment = '') => call<{ to: string }>(`${BASE}/test`, send({ content, brand, segment })),

  queue: () => call<{ emails: QueueRow[]; coming: { on: string; title: string }[] }>(`${BASE}/queue`),
  email: (id: string, segment = '') => call<Email>(`${BASE}/emails/${id}?segment=${segment}`),
  progress: (id: string) => call<Progress & { people: SentPerson[] }>(`${BASE}/emails/${id}/progress`),
  create: (v: SaveBody) => call<{ id: string }>(`${BASE}/emails`, send(v)),
  save: (id: string, v: SaveBody) => call<{ id: string }>(`${BASE}/emails/${id}`, send(v, 'PUT')),
  act: (id: string, act: 'approve' | 'skip' | 'later' | 'back' | 'stop', send_at?: string) => call<{ status: string }>(`${BASE}/emails/${id}`, send({ act, send_at })),

  news: () => call<News[]>(`${BASE}/news`),
  hideNews: (id: string) => call(`${BASE}/news/${id}/hide`, send({})),

  oneOff: () => call<OneOff>(`${BASE}/one-off`),
  oneOffFind: (q: string, group = '') => call<Pick1[]>(`${BASE}/one-off/find?${new URLSearchParams({ q, group })}`),
  oneOffCheck: (text: string) => call<{ people: Pick1[]; ours: number; more: number }>(`${BASE}/one-off/check`, send({ text })),
  oneOffPeople: (id: string) => call<Pick1[]>(`${BASE}/one-off/${id}/people`),
  oneOffList: (name: string, emails: string[]) => call<OneOff['lists']>(`${BASE}/one-off/lists`, send({ name, emails }, 'PUT')),

  offers: () => call<Offer[]>(`${BASE}/offers`),
  makeOffer: (v: Record<string, unknown>) => call<Offer>(`${BASE}/offers`, send(v)),
  stopOffer: (id: string) => call(`${BASE}/offers/${id}/stop`, send({})),
  brandEmail: (v: { url: string; info: string; brand: string; offer_code: string; to_email: string; promised: boolean }, signal?: AbortSignal) => call<BrandEmail>(`${BASE}/brand-email`, send(v, 'POST', signal)),
  brandPicture: (v: { brand: string; about: string; photos: string[] }, signal?: AbortSignal) => call<{ urls: string[] }>(`${BASE}/brand-email/picture`, send(v, 'POST', signal)),
  brandPhoto: (url: string) => call<{ url: string }>(`${BASE}/brand-email/photo`, send({ url })),
  brandSend: (v: { email: string; name: string; brand: string; website: string; info: string; barter: boolean; content: Content; follow: Content[]; cc: string[]; newsletter: boolean }) =>
    call<{ to: string; follow: number; missed: string[] }>(`${BASE}/brand-email/send`, send(v)),
  brandSent: () => call<BrandSent[]>(`${BASE}/brand-email/sent`),
  brandReplied: (run: string) => call(`${BASE}/brand-email/${run}/replied`, send({})),

  funnels: () => call<{ funnels: Funnel[]; held: Held[]; tomorrow: Tomorrow[] }>(`${BASE}/funnels`),
  switchFunnel: (key: string, state: 'on' | 'paused' | 'practice') => call(`${BASE}/funnels/${key}`, send({ state })),
  approveFunnel: (key: string) => call<{ approved: number }>(`${BASE}/funnels/${key}/approve`, send({})),
  stopRun: (id: string) => call(`${BASE}/runs/${id}/stop`, send({})),
  results: (days: number) => call<Results>(`${BASE}/results?days=${days}`),
}

export type OutreachRow = {
  id: string; company: string; contact_name: string | null; contact_email: string; title: string | null; website: string | null; why: string | null
  picks: Creator[]; emails: { subject: string; body: string }[]; step: number; next_on: string | null
  state: 'ready' | 'running' | 'replied' | 'done' | 'stopped'; deal_id: string | null; owner: string | null; mine: boolean
}
export const outreachApi = {
  list: () => call<OutreachRow[]>(DESK),
  creators: (q: string) => call<Creator[]>(`${DESK}/creators?q=${encodeURIComponent(q)}`),
  create: (v: Record<string, unknown>) => call<{ id: string }>(DESK, send(v)),
  act: (id: string, act: 'sent' | 'replied' | 'stop' | 'edit', emails?: { subject: string; body: string }[]) => call(`${DESK}/${id}`, send({ act, emails })),
}
