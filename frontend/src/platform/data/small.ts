import * as z from 'zod/mini'
import { API_BASE, authFetch } from '@/platform/bridge/http'
import { recall, remember } from '@/platform/bridge/store'
import { ApiError, asApiError, type call } from './http'
import type { Draft, Ports, Prefs, StoredFile } from './ports'
import { key, type ReadDef } from './query'
import { PATH, isRec, openProblem, type Envelope } from './wire.pure'

/** The small stores behind the ports, written once for every root: the look, drafts, files, reports, the last choices of a screen.
 *  A door is call or brandCall. null: a page without a person, which asks the server for nothing. */
export type Door = typeof call
const anything = z.unknown()
export const answer = <T>(data: T): Envelope<T> => ({ data, meta: { next: null, total: null, asOf: null }, submitted: null, scheduled: false, undo: null })
/** A read this surface does not have: it is there at once and holds nothing. */
export const nothing = <T>(name: string, data: T): ReadDef<T> => ({ key: ['fp', 'none', name], fetch: async () => answer(data), fresh: 'lookup' })
/** A thing that is not there any more, or never was this person's, is an answer and not an error. */
export async function orNull<T>(asked: Promise<Envelope<T>>): Promise<Envelope<T | null>> {
  try { return await asked } catch (e) { const err = asApiError(e); if (err.kind === 'missing' || err.kind === 'refused' || err.kind === 'switched-off') return answer(null); throw e }
}

export const PREFS: Prefs = { density: 'comfortable', theme: 'system', calm: false, rail: false, singleKeys: true, toastMs: 6000 }
const oneOf = <T>(v: unknown, all: readonly T[], otherwise: T): T => { const i = all.findIndex((x) => x === v); return i < 0 ? otherwise : all[i] ?? otherwise }
/** What is stored, as far as it can be read. A word nobody knows keeps what was there. */
export function openPrefs(v: unknown, was: Prefs = PREFS): Prefs {
  const p = isRec(v) ? v : {}, flag = (k: 'calm' | 'rail' | 'singleKeys'): boolean => (typeof p[k] === 'boolean' ? p[k] === true : was[k])
  return {
    density: oneOf<Prefs['density']>(p['density'], ['comfortable', 'compact'], was.density), theme: oneOf<Prefs['theme']>(p['theme'], ['system', 'light', 'dark'], was.theme),
    calm: flag('calm'), rail: flag('rail'), singleKeys: flag('singleKeys'), toastMs: oneOf<Prefs['toastMs']>(p['toastMs'], [6000, 20000, 0], was.toastMs),
  }
}
const parsed = (text: string | null): unknown => { if (text === null) return null; try { return JSON.parse(text) } catch { return null } }
export type PrefsStore = Ports['prefs'] & { /** Reads what the server keeps for this person. A server that does not answer leaves what this browser knew. */ load: () => Promise<void> }
export function makePrefs(door: Door | null, who: string): PrefsStore {
  const at = `prefs.${who}`, heard = new Set<() => void>()
  let now = openPrefs(parsed(recall(at)))
  const put = (next: Prefs) => { if (JSON.stringify(next) === JSON.stringify(now)) return; now = next; remember(at, JSON.stringify(next)); heard.forEach((f) => f()) }
  const ask = async (method: 'GET' | 'PATCH', body?: Partial<Prefs>): Promise<unknown> => { try { return (await door?.(anything, method, PATH.prefs, body ? { body } : {}))?.data } catch { return null /* This browser keeps the choice. */ } }
  return {
    now: () => now, subscribe: (f) => { heard.add(f); return () => { heard.delete(f) } }, set: (p) => { put(openPrefs({ ...now, ...p }, now)); void ask('PATCH', p) },
    load: async () => { const before = now, kept = await ask('GET'); if (isRec(kept) && before === now) put(openPrefs(kept, now)) },
  }
}

const DraftBody = z.object({ text: z.string(), body: z.optional(z.unknown()), at: z.string() })
/** What is written in this tab is always the newest, whether or not the server has it yet. One place is written one at a time, in the order it was typed. */
export function makeDrafts(door: Door | null): Ports['drafts'] {
  const mine = new Map<string, Draft | null>(), line = new Map<string, Promise<void>>(), path = (place: string) => `${PATH.drafts}/${encodeURIComponent(place)}` as const
  const later = (place: string, send: (d: Door) => Promise<unknown>) => {
    if (!door) return
    const one = async () => { try { await send(door) } catch { return /* It stays in this tab, and the next write carries all of it. */ } }
    line.set(place, (line.get(place) ?? Promise.resolve()).then(one))
  }
  return {
    read: async (place) => {
      const here = mine.get(place)
      if (here !== undefined || !door) return here ?? null
      try { return (await door(z.nullable(DraftBody), 'GET', path(place))).data } catch { return null /* No draft there, or no answer: the field starts empty. */ }
    },
    write: (place, d) => { mine.set(place, d); later(place, (to) => to(anything, 'PUT', path(place), { body: d })) },
    drop: (place) => { mine.set(place, null); later(place, (to) => to(anything, 'DELETE', path(place))) },
  }
}

const Place = z.object({ id: z.string(), put: z.object({ url: z.string(), method: z.optional(z.string()), headers: z.optional(z.record(z.string(), z.string())) }) })
const Stored = z.object({ id: z.string(), name: z.string(), type: z.string(), size: z.number() }), Address = z.object({ url: z.string(), name: z.string(), type: z.string(), until: z.string() })
const refused = (said: string) => new ApiError(openProblem(422, { detail: said }, null, true)), cutOff = () => new ApiError(openProblem(0, null, null, true))
/** Only a page on https or on this computer can work out a file's sum. Without one the server simply keeps the file twice. */
async function sum(file: File): Promise<string | null> {
  if (!('subtle' in crypto)) return null
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await file.arrayBuffer())), (b) => b.toString(16).padStart(2, '0')).join('')
}
/** The bytes go straight to the place the server named. Only this can say how much of it has gone. */
const carry = (put: z.infer<typeof Place>['put'], file: File, onProgress: (share: number) => void, signal: AbortSignal): Promise<void> => new Promise((done, fail) => {
  const req = new XMLHttpRequest(), stop = () => req.abort()
  req.open(put.method ?? 'PUT', put.url)
  for (const [k, v] of Object.entries(put.headers ?? {})) req.setRequestHeader(k, v)
  req.upload.onprogress = (e) => { if (e.lengthComputable && e.total > 0) onProgress(e.loaded / e.total) }
  req.onload = () => { if (req.status >= 200 && req.status < 300) done(); else fail(refused('The file could not be stored.')) }
  req.onerror = () => fail(cutOff())
  req.onabort = () => fail(new DOMException('The upload was stopped.', 'AbortError'))
  req.onloadend = () => signal.removeEventListener('abort', stop)
  signal.addEventListener('abort', stop, { once: true })
  req.send(file)
})
/** Ask for a place, put the bytes there, say they are there, and read back its address. */
export const makeUpload = (door: Door): Ports['upload'] => async (file, { onProgress, signal }): Promise<StoredFile> => {
  const { id, put } = (await door(Place, 'POST', PATH.files, { body: { name: file.name, type: file.type, bytes: file.size, sha256: await sum(file) }, signal })).data, at = `${PATH.files}/${encodeURIComponent(id)}` as const
  signal.throwIfAborted()
  if (put.url.startsWith('/')) {
    const res = await authFetch(API_BASE + put.url, { method: put.method ?? 'PUT', body: file, signal, ...(put.headers ? { headers: put.headers } : {}) })
    if (!res.ok) throw refused('The file could not be stored.')
  } else await carry(put, file, onProgress, signal)
  onProgress(1)
  const kept = (await door(Stored, 'POST', `${at}/ready`, { body: {}, signal })).data
  return { ...kept, url: (await door(Address, 'GET', at, { signal })).data.url }
}
/** The address of a file that is stored already. It is asked again before it ends (FRESH.file). */
export const makeFiles = (door: Door): NonNullable<Ports['files']> => (id) => ({ key: key.part('file', id, 'address'), fetch: (signal) => door(Address, 'GET', `${PATH.files}/${encodeURIComponent(id)}`, { signal }), fresh: 'file' })
/** A page without a person has nowhere to put a file. */
export const noUpload: Ports['upload'] = () => Promise.reject(refused('A file cannot be added here.'))

/** What went wrong on a screen, for the people who mend it. The same line once per session; what a person writes always goes. */
export function makeReport(door: Door | null, upload: Ports['upload']): Ports['report'] {
  const told = new Set<string>()
  return ({ what, detail, file }) => {
    const line = `${what} ${detail}`
    if (!door || (what !== 'flaw' && told.has(line))) return
    told.add(line)
    const send = async () => {
      const held = file ? await upload(file, { subject: null, onProgress: () => undefined, signal: new AbortController().signal }) : null
      await door(anything, 'POST', PATH.flaws, { body: { what, detail: detail.slice(0, 2000), ...(held ? { file_id: held.id } : {}) } })
    }
    send().catch(() => { told.delete(line) /* Not told yet: the next time it happens it is sent again. */ })
  }
}
export const makeMemory = (who: string): Ports['memory'] => ({ get: (screen) => recall(`screen.${who}.${screen}`), set: (screen, query) => remember(`screen.${who}.${screen}`, query) })
const NOBODY_HERE: readonly never[] = []
export const alone: Ports['here'] = { people: () => NOBODY_HERE, subscribe: () => () => undefined }
export const whyFrom = (texts: Readonly<Record<string, { text: string; guide: string }>>): Ports['why'] => (key) => (Object.hasOwn(texts, key) ? texts[key] ?? null : null)
