import { API_ROOT } from '@/platform/data/wire.pure'
type Answer = { data: unknown; meta?: object } | { body: object; status: number } | { status: number; detail: string; code?: string; current?: unknown } | { file: string; type: string } | 'pending' | 'offline'
interface Stage { fpAnswers?: Record<string, Answer | Answer[]>; fpAsked?: { key: string; headers: Record<string, string>; body: unknown }[]; /** Requests that are never answered. The runner does not wait for them. */ fpHeld?: number }
/** The stage has no server. A screen's story says what it would answer; a request with no answer fails the test. A list of answers is given in order, the last one again. */
async function answer(url: string, init: RequestInit = {}): Promise<Response> {
  const w = window as unknown as Stage, at = new URL(url, 'http://localhost'), key = `${init.method ?? 'GET'} ${at.pathname.replace(API_ROOT, '')}`
  ;(w.fpAsked ??= []).push({ key: key + at.search, headers: { ...(init.headers as Record<string, string> | undefined) }, body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body instanceof FormData ? [...init.body.keys()] : null })
  const all = w.fpAnswers?.[key], found = Array.isArray(all) ? (all.length > 1 ? all.shift() : all[0]) : all
  if (found === undefined) { console.error(`A story asked for "${key}" and has no answer for it.`); return new Response('{"detail":"No answer in this story."}', { status: 500 }) }
  if (found === 'pending') { w.fpHeld = (w.fpHeld ?? 0) + 1; return new Promise(() => undefined) }
  if (found === 'offline') throw new TypeError('Failed to fetch')
  if ('file' in found) return new Response(found.file, { status: 200, headers: { 'Content-Type': found.type } })
  if ('body' in found) return new Response(JSON.stringify(found.body), { status: found.status })
  return 'status' in found ? new Response(JSON.stringify({ success: false, ...found }), { status: found.status }) : new Response(JSON.stringify({ success: true, ...found }))
}
export const API_BASE = '', authFetch = answer, openFetch = answer
