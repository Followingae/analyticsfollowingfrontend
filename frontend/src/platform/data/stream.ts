import { API_BASE, authFetch } from '@/platform/bridge/http'
import { ApiError, query } from './http'
import { hintOf, type LiveWire } from './live'
import { API_ROOT, PATH, isRec, openProblem } from './wire.pure'

/** The two addresses of the live connection. The stream is read by hand, because an EventSource cannot carry a token. */
export const openLive: LiveWire['open'] = (signal) => authFetch(API_BASE + API_ROOT + PATH.live, { signal, headers: { Accept: 'text/event-stream' } })
/** What changed since a place in the stream. Its meta is not a list's, so it is read here. */
export const since: LiveWire['since'] = async (after, signal) => {
  const res = await authFetch(API_BASE + API_ROOT + PATH.since + query({ after }), { signal }), body: unknown = res.ok ? await res.json() : null
  if (!isRec(body)) throw new ApiError(openProblem(res.status, null, res.headers.get('x-request-id')))
  const meta = isRec(body['meta']) ? body['meta'] : {}, rows: readonly unknown[] = Array.isArray(body['data']) ? body['data'] : [], at = meta['after']
  return { hints: rows.flatMap((r) => hintOf(JSON.stringify(r)) ?? []), cursor: typeof at === 'string' || typeof at === 'number' ? String(at) : after, resync: meta['resync'] === true }
}
