import * as z from 'zod/mini'
import { API_BASE, authFetch, openFetch } from '@/platform/bridge/http'
import { API_ROOT, openEnvelope, openProblem, type Envelope, type Failure, type Problem } from './wire.pure'

export class ApiError extends Error {
  readonly problem: Problem
  constructor(problem: Problem) { super(problem.message); this.name = 'ApiError'; this.problem = problem }
  get kind(): Failure { return this.problem.kind }
}
export const asApiError = (e: unknown): ApiError => (e instanceof ApiError ? e : new ApiError(openProblem(500, null, null)))
export type Params = Readonly<Record<string, string | number | boolean | readonly string[] | null | undefined>>
export interface Call {
  params?: Params
  body?: unknown
  /** Instead of body: today's multipart endpoints only. New uploads go through ports.upload. The browser writes the content type. */
  form?: FormData
  signal?: AbortSignal
  /** One per press, made when it is pressed and kept by Retry, so a press that landed is never done twice. */
  idem?: string
  /** The fingerprint of exactly what the person was shown and agreed to. The server refuses to do anything else. */
  confirm?: string | null
  /** Why, in the person's words, for whoever approves it and for the history. */
  why?: string | null
  /** The page is closing: the browser finishes the request without us. */
  keepalive?: boolean
  /** A public token page. No session is read, none is sent. */
  open?: boolean
}
export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export function query(params: Params = {}): string {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) for (const x of Array.isArray(v) ? v : [v]) if (x !== null && x !== undefined && x !== '') q.append(k, String(x))
  return q.size ? `?${q}` : ''
}
/** The answer, or an ApiError with a sentence. Nothing else ever comes out of here, except a read that was cancelled. */
async function ask(method: Method, url: string, c: Call): Promise<Response> {
  const write = method !== 'GET', body = c.form ?? (c.body === undefined ? undefined : JSON.stringify(c.body))
  const headers: Record<string, string> = {
    ...(c.body === undefined || c.form ? {} : { 'Content-Type': 'application/json' }), ...(c.idem ? { 'Idempotency-Key': c.idem } : {}), ...(c.confirm ? { 'X-Confirm': c.confirm } : {}),
    ...(c.why ? { 'X-Why': encodeURIComponent(c.why) } : {}),
  }
  let res: Response
  try {
    res = await (c.open ? openFetch : authFetch)(API_BASE + url + query(c.params), { method, headers, ...(body === undefined ? {} : { body }), ...(c.signal ? { signal: c.signal } : {}), ...(c.keepalive ? { keepalive: true } : {}) })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e
    throw new ApiError(openProblem(0, null, null, write))
  }
  if (res.ok) return res
  const text = await res.text()
  let problem: unknown
  try { problem = JSON.parse(text) } catch { problem = null }
  throw new ApiError(openProblem(res.status, problem, res.headers.get('x-request-id'), write))
}
async function send(method: Method, url: string, c: Call): Promise<Envelope<unknown>> {
  const res = await ask(method, url, c), text = res.status === 204 ? '' : await res.text()
  let body: unknown
  try { body = text === '' ? null : JSON.parse(text) } catch { throw new ApiError(openProblem(500, null, res.headers.get('x-request-id'), method !== 'GET')) }
  return openEnvelope(res.status, body)
}
/** An answer that does not match its schema throws in development and in the gate. In production the team's screens report it
 *  and carry on with what came; a brand screen refuses it. A field the schema does not name is dropped in both. */
function match<T>(schema: z.core.$ZodType<T>, e: Envelope<unknown>, where: string, strict: boolean): Envelope<T> {
  if (e.scheduled || (e.submitted && (e.data === null || e.data === undefined || !z.safeParse(schema, e.data).success))) return { ...e, data: undefined as T }
  const read = z.safeParse(schema, e.data)
  if (read.success) return { ...e, data: read.data }
  const first = read.error.issues[0], at = `${where} answered in a shape the screen does not expect: ${first?.path.join('.') ?? ''} ${first?.message ?? ''}`
  drift(at)
  if (strict || process.env.NODE_ENV !== 'production') throw new ApiError({ ...openProblem(500, null, null), message: strict ? 'This could not be shown.' : at })
  return { ...e, data: e.data as T }
}
let reportDrift: (line: string) => void = () => undefined
/** Something the server said that a screen could not use. Once per line and session, to POST /flaws. */
export const drift = (line: string): void => { reportDrift(line) }
/** Set once by the root: POST /flaws, at most one per address and session. */
export const onDrift = (f: (line: string) => void): void => { reportDrift = f }
export const call = async <T>(schema: z.core.$ZodType<T>, method: Method, path: `/${string}`, c: Call = {}): Promise<Envelope<T>> => match(schema, await send(method, API_ROOT + path, c), `${method} ${path}`, false)
export const page = <R>(row: z.core.$ZodType<R>, path: `/${string}`, c: Call = {}): Promise<Envelope<readonly R[]>> => call(z.array(row) as z.core.$ZodType<readonly R[]>, 'GET', path, c)
/** The same two under /brand, and one under /public, which sends no session. A wrong shape is refused there, in production too. */
export const brandCall = async <T>(schema: z.core.$ZodType<T>, method: Method, path: `/${string}`, c: Call = {}): Promise<Envelope<T>> => match(schema, await send(method, `${API_ROOT}/brand${path}`, c), `${method} /brand${path}`, true)
export const brandPage = <R>(row: z.core.$ZodType<R>, path: `/${string}`, c: Call = {}): Promise<Envelope<readonly R[]>> => brandCall(z.array(row) as z.core.$ZodType<readonly R[]>, 'GET', path, c)
export const publicCall = async <T>(schema: z.core.$ZodType<T>, method: Method, path: `/${string}`, c: Call = {}): Promise<Envelope<T>> => match(schema, await send(method, `${API_ROOT}/public${path}`, { ...c, open: true }), `${method} /public${path}`, true)
/** One of today's endpoints, as it answers today. The address is written in full. */
export const legacy = async <T>(schema: z.core.$ZodType<T>, method: Method, path: `/api/${string}`, c: Call = {}): Promise<Envelope<T>> => match(schema, await send(method, path, c), `${method} ${path}`, false)
export interface GotFile { blob: Blob; /** The server's own name for it, where the browser may read it. */ name: string | null }
async function got(method: Method, url: string, c: Call): Promise<GotFile> {
  const res = await ask(method, url, c), m = /filename="?([^";]+)/i.exec(res.headers.get('content-disposition') ?? '')
  return { blob: await res.blob(), name: m?.[1] ?? null }
}
/** An export, a PDF, the bank file: the same errors, the bytes instead of JSON. */
export const file = (method: 'GET' | 'POST', path: `/${string}`, c: Call = {}): Promise<GotFile> => got(method, API_ROOT + path, c)
export const legacyFile = (method: 'GET' | 'POST', path: `/api/${string}`, c: Call = {}): Promise<GotFile> => got(method, path, c)
