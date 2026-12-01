/** The one file that knows the server's addresses and its JSON. Everything above it reads Envelope, Problem and Me and nothing else. No import,
 *  so today's pages can read it for nothing. */
export const API_ROOT = '/api/platform/v1'
export const PATH = { me: '/me', areas: '/switches', undo: '/undo', live: '/live', since: '/changes', counts: '/counts', flaws: '/flaws', prefs: '/prefs', drafts: '/drafts', views: '/views', files: '/files', here: '/here', timings: '/today/timings' } as const
/** POST <the action's address><PREVIEW>, with the body of the press, answers its card and changes nothing. */
export const PREVIEW = '/preview'
/** The field of a body that carries the version the person read. */
export const VERSION = 'expected_version'
export type Grant = 'do' | 'submit' | 'no'
/** Action key to the server's word, on the person (GET me) and on any row that changes it. Read it with grant(). */
export type Can = Readonly<Record<string, string>>
export interface Meta { next: string | null; total: number | null; asOf: string | null }
export interface Envelope<T> {
  data: T
  meta: Meta
  /** The press was stored for approval and nothing has changed yet. It is an answer, never an error and never "done". */
  submitted: { id: string; title: string; said: string } | null
  /** Decided, and carried out by the server when the undo window has passed, whatever this tab does. data is not the record. */
  scheduled: boolean
  /** seconds: what was left of the window when the server answered. Counted here from the answer, never from this device's clock. */
  undo: { id: string; seconds: number | null } | null
}
export type Failure = 'offline' | 'signed-out' | 'refused' | 'missing' | 'conflict' | 'invalid' | 'switched-off' | 'old-tab' | 'too-fast' | 'server'
export interface Problem { kind: Failure; status: number; code: string | null; message: string; fields: Readonly<Record<string, string>>; current: unknown; requestId: string | null; /** Seconds. */ wait: number | null; /** The request could have changed something. */ write: boolean }
type Rec = Readonly<Record<string, unknown>>
export const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null)
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const rec = (v: unknown): Rec => (isRec(v) ? v : {})
const words = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
/** "do" presses, "submit" asks. Anything else, or nothing, draws no button. */
export const grant = (g: unknown): Grant => (g === 'do' || g === 'yes' || g === true ? 'do' : g === 'submit' ? 'submit' : 'no')
export function openEnvelope<T>(status: number, body: unknown): Envelope<T> {
  if (!isRec(body) || !('data' in body || 'success' in body || 'held_for_approval' in body)) return { data: body as T, meta: { next: null, total: null, asOf: null }, submitted: null, scheduled: false, undo: null }
  const meta = rec(body['meta']), data = 'data' in body ? body['data'] : null, sub = rec(body['submission']), undo = isRec(body['undo']) ? body['undo'] : rec(meta['undo'])
  const asked = status === 202 || body['held_for_approval'] === true
  return {
    data: data as T,
    meta: { next: str(meta['next_cursor']) ?? str(meta['next']), total: num(meta['total']), asOf: str(meta['as_of']) },
    submitted: asked ? { id: str(body['pending_action_id']) ?? str(sub['id']) ?? '', title: str(sub['title']) ?? '', said: (str(body['detail']) ?? 'Sent for approval').replace(/\.$/, '') } : null,
    scheduled: str(undo['id']) !== null && rec(data)['state'] === 'scheduled',
    undo: str(undo['id']) ? { id: String(undo['id']), seconds: num(undo['seconds']) } : null,
  }
}
const BY_STATUS: Readonly<Record<number, Failure>> = { 0: 'offline', 400: 'invalid', 401: 'signed-out', 403: 'refused', 404: 'missing', 405: 'missing', 409: 'conflict', 410: 'missing', 413: 'invalid', 415: 'invalid', 422: 'invalid', 423: 'switched-off', 426: 'old-tab', 429: 'too-fast' }
const BY_CODE: Readonly<Record<string, Failure>> = { refresh_required: 'old-tab', switched_off: 'switched-off', not_enabled: 'switched-off', slow_down: 'too-fast' }
export const SAY: Readonly<Record<Failure, string>> = {
  offline: 'The request did not reach the server.', 'signed-out': 'Sign in again to carry on. What you typed is kept.', refused: 'This is not part of your role.',
  missing: 'This is not here any more, or it was never yours to see.', conflict: 'Somebody changed this a moment ago.', invalid: 'Something in the form needs fixing.',
  'switched-off': 'This is not switched on yet.', 'old-tab': 'This page is out of date. Reload it and try again.', 'too-fast': 'Too many at once. Wait a moment.', server: 'The server could not answer.',
}
/** A write that broke after it was sent may have landed. Its key makes a second try harmless, and that is what is said. */
export const UNSURE = 'We could not confirm this. Try again: it will not be done twice.'
/** A failure always has a sentence a person can act on. The flat answer of the new server, {error: {...}} of today's, and FastAPI's own 422 list are all read. */
export function openProblem(status: number, body: unknown, requestId: string | null, write = false): Problem {
  const b = rec(body), detail = b['detail'], err = isRec(b['error']) ? b['error'] : rec(detail)
  const code = str(b['code']) ?? str(err['code']) ?? str(err['error']) ?? str(b['error']), fields: Record<string, string> = {}
  for (const [f, m] of Object.entries(isRec(err['fields']) ? err['fields'] : rec(b['fields']))) fields[f] = String(m)
  if (Array.isArray(detail)) for (const d of detail) if (isRec(d) && Array.isArray(d['loc'])) fields[d['loc'].slice(1).join('.')] = str(d['msg']) ?? 'Check this.'
  const kind = (code !== null ? BY_CODE[code] : undefined) ?? BY_STATUS[status] ?? 'server'
  return { kind, status, code, message: str(detail) ?? str(err['message']) ?? (write && (kind === 'offline' || kind === 'server') ? UNSURE : SAY[kind]), fields, current: b['current'] ?? err['current'] ?? null, requestId: str(b['request_id']) ?? str(err['id']) ?? requestId, wait: num(b['retry_after']), write }
}
/** GET switches: {areas: ["creators"]}. A {switches: {"area.creators": true}} map is read the same way. */
export function openAreas(data: unknown): string[] {
  const d = rec(data), map = rec(d['switches'])
  if (Array.isArray(d['areas'])) return words(d['areas'])
  return Object.keys(map).filter((k) => k.startsWith('area.') && map[k] === true).map((k) => k.slice(5))
}
export interface Me { id: string; name: string; image: string | null; role: string; money: { cost: boolean; sell: boolean; margin: boolean; payout: boolean }; can: Can; modules: Readonly<Record<string, string>>; viewOnly: boolean; owns: readonly string[] }
const ROLE: Readonly<Record<string, string>> = { super_admin: 'founder', superadmin: 'founder', talent_manager: 'talent', account_manager: 'account', business_development: 'sales', none: 'view_only' }
const OWNS: Readonly<Record<string, readonly string[]>> = { founder: ['founder', 'leadership', 'finance'], cofounder: ['leadership', 'finance'], ceo: ['leadership', 'finance'], talent: ['talent'], account: ['account'], sales: ['sales'], brand: ['client'], merchant: ['client', 'venue'] }
/** GET me. money is the server's word for what this person may see. An unknown word sees nothing, and a view-only login sees nothing whatever the word is. An empty owns means it was not said. */
export function openMe(data: unknown): Me {
  const d = rec(data), role = str(d['role']) ?? 'view_only', word = ROLE[role] ?? role, viewOnly = d['view_only'] === true || word === 'view_only', who = viewOnly ? 'view_only' : word, m = viewOnly ? 'none' : d['money'], all = m === 'leadership'
  const text = (v: unknown) => Object.fromEntries(Object.entries(rec(v)).filter((e): e is [string, string] => typeof e[1] === 'string')), owns = words(d['owns'])
  return {
    id: str(d['id']) ?? '', name: str(d['name']) ?? '', image: str(d['image']), role: who, viewOnly, can: text(d['can']), modules: text(d['modules']),
    money: { cost: all || m === 'talent', sell: all || m === 'account', margin: all, payout: all }, owns: owns.length ? owns : OWNS[who] ?? [],
  }
}
