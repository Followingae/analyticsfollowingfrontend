'use client'
/** A hint says what changed, never what it changed to: the screen reads again through its own route and permission. */
export interface Hint { kind: string; id: string }
export interface StreamEvent { event: string; data: string; id: string | null }
/** text/event-stream read by hand, because EventSource cannot carry a bearer token. Keeps the unfinished tail. */
export function parseStream(buffer: string): { events: StreamEvent[]; rest: string } {
  const parts = buffer.replace(/\r\n?/g, '\n').split('\n\n'), rest = parts.pop() ?? '', events: StreamEvent[] = []
  for (const block of parts) {
    let event = 'message', id: string | null = null
    const data: string[] = []
    for (const line of block.split('\n')) {
      if (line === '' || line.startsWith(':')) continue
      const at = line.indexOf(':'), field = at === -1 ? line : line.slice(0, at), value = at === -1 ? '' : line.slice(at + 1).replace(/^ /, '')
      if (field === 'event') event = value; else if (field === 'data') data.push(value); else if (field === 'id') id = value
    }
    if (data.length > 0 || event !== 'message') events.push({ event, data: data.join('\n'), id })
  }
  return { events, rest }
}
/** {kind, id} and {topic: "record:proposal:<id>"} are both read. Anything else is ignored. */
export function hintOf(data: string): Hint | null {
  let v: unknown
  try { v = JSON.parse(data) } catch { return null }
  if (typeof v !== 'object' || v === null) return null
  const r = v as Record<string, unknown>
  if (typeof r['kind'] === 'string' && typeof r['id'] === 'string') return { kind: r['kind'], id: r['id'] }
  const m = typeof r['topic'] === 'string' ? /^record:([a-z_]+):(.+)$/.exec(r['topic']) : null
  return m?.[1] && m[2] ? { kind: m[1], id: m[2] } : null
}
/** Quick twice, then slowly, spread so a deploy does not bring everybody back at once. */
export const waitMs = (failures: number, random: number): number => Math.round((failures < 2 ? 3000 : Math.min(60_000, 5000 * 2 ** (failures - 2))) * (1 + random * 0.5))
/** onHints: these records changed. onResync: the server could not keep them apart (a deploy, a full buffer, a cursor that is too old), so everything on screen is read again. */
export interface LiveWire { open: (signal: AbortSignal) => Promise<Response>; since: (after: string | null, signal: AbortSignal) => Promise<{ hints: Hint[]; cursor: string | null; resync: boolean }>; onHints: (hints: readonly Hint[]) => void; onResync: () => void }
const RESYNC: Hint = { kind: 'resync', id: '*' }, isResync = (h: Hint) => h.kind === 'resync'
const NAME = 'fp-live', HIDDEN_MS = 60_000, POLL_MS = 20_000
const pause = (ms: number, signal: AbortSignal) => new Promise<void>((done) => { const t = setTimeout(done, ms); signal.addEventListener('abort', () => { clearTimeout(t); done() }, { once: true }) })
/** One connection per browser, held by one visible tab (a Web Lock), shared with the others (a BroadcastChannel). No visible tab, no connection.
 *  Two failures in a row fall back to asking every 20 seconds, then the stream is tried again. Returns the way to stop. */
export function startLive({ open, since, onHints, onResync }: LiveWire): () => void {
  const bus = new BroadcastChannel(NAME)
  const hear = (hints: Hint[]) => { if (hints.some(isResync)) onResync(); const rest = hints.filter((h) => !isResync(h)); if (rest.length) onHints(rest) }
  bus.onmessage = (e: MessageEvent<Hint[]>) => hear(e.data)
  const tell = (hints: Hint[]) => { if (hints.length) { hear(hints); bus.postMessage(hints) } }
  let cursor: string | null = null
  async function hold(signal: AbortSignal): Promise<void> {
    let failures = 0
    while (!signal.aborted) {
      const began = Date.now()
      try {
        const res = await open(signal)
        if (!res.ok || !res.body) throw new Error(`stream ${res.status}`)
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
        for (let buffer = ''; ;) {
          const { value, done } = await reader.read()
          if (done) break
          const out = parseStream(buffer + value)
          buffer = out.rest
          for (const ev of out.events) if (ev.id) cursor = ev.id
          tell(out.events.flatMap((ev) => (ev.event === 'resync' ? RESYNC : hintOf(ev.data)) ?? []))
        }
        failures = Date.now() - began > 30_000 ? 0 : failures + 1
      } catch { failures += 1 /* A dropped stream is normal. What a person sees is refetched, never guessed. */ }
      if (signal.aborted) return
      await pause(failures >= 2 ? POLL_MS : waitMs(failures, Math.random()), signal)
      if (failures < 2 || signal.aborted) continue
      try { const r = await since(cursor, signal); cursor = r.cursor; tell(r.resync ? [RESYNC] : r.hints) } catch { await pause(waitMs(failures, Math.random()), signal) }
    }
  }
  let turn: AbortController | null = null, timer = 0
  const want = () => {
    window.clearTimeout(timer)
    if (turn) return
    const mine = new AbortController()
    turn = mine
    navigator.locks.request(NAME, { signal: mine.signal }, () => hold(mine.signal)).catch(() => undefined)
  }
  const drop = () => { turn?.abort(); turn = null }
  const onVisible = () => { if (document.visibilityState === 'visible') want(); else timer = window.setTimeout(drop, HIDDEN_MS) }
  document.addEventListener('visibilitychange', onVisible)
  if (document.visibilityState === 'visible') want()
  return () => { document.removeEventListener('visibilitychange', onVisible); window.clearTimeout(timer); drop(); bus.close() }
}
