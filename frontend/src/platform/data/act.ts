'use client'
import { useQueryClient, type InfiniteData, type QueryClient, type QueryKey } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import * as z from 'zod/mini'
import type { Allowed } from '@/platform/access/viewer'
import { saveBlob } from '@/platform/lib/download'
import { uuid } from '@/platform/lib/id'
import { verbOf, type VerbId } from '@/platform/state/verb'
import type { VERBS } from '@/platform/state/verbs'
import { changesOf, plainSpec, specOf, type ConfirmSpec, type NoteAsk, type Reading } from './confirm-spec'
import { ApiError, asApiError, brandCall, call, drift, publicCall, type GotFile } from './http'
import { key, renew, type ListQuery } from './query'
import type { Receipts } from './receipts'
import { asCard, BrandCard, Card } from './shape'
import { PATH, PREVIEW, isRec, openProblem, type Envelope } from './wire.pure'

/** What a press needs from the root, so data/ never imports core/. No host above it: nothing goes ahead. */
export interface ActHost {
  /** null: not agreed to. note: the reason, where one was asked for. */
  confirm: (spec: ConfirmSpec, verb: VerbId, mode: 'do' | 'submit') => Promise<{ note: string | null } | null>
  receipts: Receipts
  grant: (verb: VerbId, row?: Allowed | null) => 'do' | 'submit' | null
  openDecision: (id: string) => void
  /** Keeps a Log entry or a comment written without a connection (data/outbox.ts). False: it cannot be kept here. */
  keep: (w: { verb: Kept; idem: string; path: `/${string}`; body: unknown; line: string }) => Promise<boolean>
}
export const ActHostContext = createContext<ActHost | null>(null)
/** The only two things that may wait on a device. Nothing that reaches a creator, a client or money is ever sent later by itself, so no other verb compiles with keep. */
export type Kept = 'newEntry' | 'comment'
export interface RunOptions { idem: string; keepalive: boolean; confirm: string | null; note: string | null }
export interface CacheEdit { key: QueryKey; change: (data: unknown) => unknown }
type AskOf<K extends VerbId> = (typeof VERBS)[K]['ask']
interface Common<V, R> {
  /** "Sara moved to Guide sent". A fact about what happened, never "Success". r is undefined when it was stored, held or still waits out its undo window. */
  receipt: (v: V, r: R | undefined) => string
  /** Everything the action may have changed. Read again once the server has answered. */
  touches: (v: V) => readonly QueryKey[]
  /** Shown before the server answers. Only for what may be undone, and only when the person does it rather than asks for it. */
  edit?: (v: V) => readonly CacheEdit[]
}
/** A destructive verb says what goes and what stays. Amounts, recipients and what changes come from the server's card and can be written nowhere else. */
type Says<V, K extends VerbId> = AskOf<K> extends 'destructive' ? { readings: (v: V) => readonly Reading[]; typeText?: (v: V) => string } : object
type Keeps<V, K extends VerbId> = K extends Kept ? { keep?: (v: V) => string } : { keep?: never }
type Legacy<V, K extends VerbId> = AskOf<K> extends 'none' ? { confirm?: never } : { confirm: (v: V) => ConfirmSpec | null }
export interface Act<V, R, K extends VerbId = VerbId> extends Common<V, R> {
  verb: K
  send: (v: V, o: RunOptions) => Promise<Envelope<R>>
  card: ((v: V) => Promise<Card>) | null
  /** The card the person is already looking at. */
  inHand: ((v: V) => Card | null) | null
  spec: (v: V, card: Card | null) => ConfirmSpec | null
  undo: (id: string) => Promise<unknown>
  brand: boolean
  hold: number | null
  kept: ((v: V, o: RunOptions) => Parameters<ActHost['keep']>[0]) | null
}
const noteOf = (k: VerbId): NoteAsk | null => { const v = verbOf(k); return v.why === undefined ? null : { label: v.why, required: v.whyNeeded === true } }
const reasonOnly = (k: VerbId): ConfirmSpec | null => (noteOf(k) ? plainSpec(`${verbOf(k).label}?`, { note: noteOf(k) }) : null)
const takeBack = (brand: boolean) => (id: string): Promise<unknown> => (brand ? brandCall : call)(z.unknown(), 'POST', `${PATH.undo}/${encodeURIComponent(id)}`, { body: {}, idem: uuid() })
/** What the server put into a card that a person could not read is reported with the action's name. */
const told = (card: Card, verb: VerbId): Card => { const { unread } = changesOf(card); if (unread.length) drift(`The card of ${verb} has words nobody can read: ${unread.join(', ')}`); return card }
const cardIn = (brand: boolean, v: unknown): Card | null => { if (brand) { const r = z.safeParse(BrandCard, v); return r.success ? asCard(r.data) : null } const r = z.safeParse(Card, v); return r.success ? r.data : null }
export interface Sent { note: string | null; /** The fingerprint of the card that was shown. Only an approval sends it in its body. */ seen: string | null }
/** An action of the server: its address, what it sends, what it answers. The question before it is the server's own preview of it, at the same address. */
export const defineAction = <V>() => <R, const K extends VerbId>(d: Common<V, R> & Says<V, K> & Keeps<V, K> & {
  verb: K
  at: (v: V) => `/${string}`
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: (v: V, sent: Sent) => unknown
  answers: z.core.$ZodType<R>
  /** Left out: a team address. */
  side?: 'brand' | 'public'
  /** What answers a submission shows the stored card, which the screen has already drawn. It is asked about only when it has an amount, sends or takes away. */
  card?: (v: V) => Card
}): Act<V, R, K> => {
  const brand = d.side === 'brand', req = brand ? brandCall : d.side === 'public' ? publicCall : call, body = (v: V, s: Sent) => d.body?.(v, s) ?? {}
  const says = d as { readings?: (v: V) => readonly Reading[]; typeText?: (v: V) => string; keep?: (v: V) => string }, keep = says.keep
  const shown = async (v: V): Promise<Card> => {
    const path = `${d.at(v)}${PREVIEW}` as const, c = { body: body(v, { note: null, seen: null }) }
    return d.side ? asCard((await req(BrandCard, 'POST', path, c)).data) : (await call(Card, 'POST', path, c)).data
  }
  return {
    receipt: d.receipt, touches: d.touches, ...(d.edit ? { edit: d.edit } : {}), verb: d.verb, brand, hold: null, undo: takeBack(brand), inHand: d.card ?? null,
    send: (v, o) => req(d.answers, d.method ?? 'POST', d.at(v), { body: body(v, { note: o.note, seen: o.confirm }), why: o.note, idem: o.idem, confirm: o.confirm, keepalive: o.keepalive }),
    card: async (v) => told(await shown(v), d.verb),
    spec: (v, card) => (card ? specOf(verbOf(d.verb).ask, card, { readings: says.readings?.(v), typeText: says.typeText?.(v), note: noteOf(d.verb) ?? undefined }) : reasonOnly(d.verb)),
    kept: keep ? (v, o) => ({ verb: d.verb as Kept, idem: o.idem, path: d.at(v), body: body(v, { note: o.note, seen: null }), line: keep(v) }) : null,
  }
}
/** One of today's endpoints. It has no preview, so what the person is shown is written here. null: there is nobody to send it to.
 *  hold: nothing is sent until these milliseconds pass, for an endpoint that cannot take a decision back by itself. */
export const defineLegacy = <V>() => <R, const K extends VerbId>(d: Common<V, R> & Legacy<V, K> & { verb: K; send: (v: V, o: RunOptions) => Promise<Envelope<R>>; hold?: number }): Act<V, R, K> => ({
  receipt: d.receipt, touches: d.touches, ...(d.edit ? { edit: d.edit } : {}), verb: d.verb, send: d.send, brand: false, hold: d.hold ?? null, card: null, inHand: null, undo: takeBack(false), kept: null,
  spec: (v) => (d.confirm as ((v: V) => ConfirmSpec | null) | undefined)?.(v) ?? reasonOnly(d.verb),
})
/** Bytes instead of an answer: an export, a PDF, the bank file. Saved under the server's name, or ours when the browser may not read it. */
export const defineFile = <V>() => <const K extends VerbId>(d: { verb: K; get: (v: V) => Promise<GotFile>; name: (v: V) => string; receipt: (v: V) => string; confirm?: (v: V) => ConfirmSpec | null }): Act<V, null, K> => ({
  receipt: d.receipt, touches: () => [], verb: d.verb, brand: false, hold: null, card: null, inHand: null, undo: takeBack(false), kept: null, spec: (v) => d.confirm?.(v) ?? null,
  send: async (v) => { const f = await d.get(v); saveBlob(f.blob, f.name ?? d.name(v)); return { data: null, meta: { next: null, total: null, asOf: null }, submitted: null, scheduled: false, undo: null } },
})
/** Several rows at once: the ids that were chosen, or the filter when everything that matches it was. One request, one card, one receipt. */
export type Many = { ids: readonly string[] } | { filter: ListQuery; total: number }
export const Together = z.object({ done: z.int(), refused: z.array(z.object({ id: z.string(), name: z.optional(z.nullable(z.string())), why: z.string() })) })
export type Together = z.infer<typeof Together>
export const defineBulk = <const K extends VerbId>(d: { verb: K; at: `/${string}`; body?: (what: Many, sent: Sent) => unknown; said: (done: number) => string; touches: readonly QueryKey[]; side?: 'brand' } & Says<Many, K>): Act<Many, Together, K> => {
  const refused = (r: Together) => r.refused.slice(0, 3).map((x) => `. ${x.name ?? 'One'}: ${x.why}`).join('') + (r.refused.length > 3 ? `. And ${r.refused.length - 3} more` : '')
  const make = defineAction<Many>() as unknown as (x: object) => Act<Many, Together, K>
  return make({ ...d, at: () => d.at, body: (w: Many, s: Sent) => d.body?.(w, s) ?? w, answers: Together, touches: () => d.touches, receipt: (w: Many, r: Together | undefined) => (r ? d.said(r.done) + refused(r) : d.said('ids' in w ? w.ids.length : w.total)) })
}
/** Every cached page that can hold the row: the record, plain lists and paged lists. */
export function patchRow<T extends { id: string }>(entity: string, id: string, change: Partial<T>): CacheEdit[] {
  const row = (r: T): T => (r.id === id ? { ...r, ...change } : r), env = (e: Envelope<unknown>): Envelope<unknown> => (Array.isArray(e.data) ? { ...e, data: (e.data as T[]).map(row) } : e)
  return [
    { key: key.one(entity, id), change: (d) => { const e = d as Envelope<T> | undefined; return e && e.data && e.data.id === id ? { ...e, data: { ...e.data, ...change } } : d } },
    { key: key.lists(entity), change: (d) => { const p = d as InfiniteData<Envelope<unknown>> | Envelope<unknown> | undefined; return !p ? d : 'pages' in p ? { ...p, pages: p.pages.map(env) } : env(p) } },
  ]
}
/** Applies the edits. The way back restores only a page nothing newer has reached since. */
function apply(qc: QueryClient, edits: readonly CacheEdit[]): () => void {
  const saved: { key: QueryKey; before: unknown; ours: unknown }[] = []
  for (const e of edits) for (const [k, before] of qc.getQueriesData<unknown>({ queryKey: e.key })) {
    if (before === undefined) continue
    const next = e.change(before)
    if (next === before) continue
    qc.setQueryData(k, next)
    saved.push({ key: k, before, ours: qc.getQueryData(k) })
  }
  return () => { for (const s of saved) if (qc.getQueryData(s.key) === s.ours) qc.setQueryData(s.key, s.before) }
}
/** What the server answered is put into the rows that show it, so a long list need not be read again for one press. */
function land(qc: QueryClient, keys: readonly QueryKey[], data: unknown): void {
  if (!isRec(data) || typeof data['id'] !== 'string') return
  const row = data as { id: string }
  for (const k of keys) if (k[0] === 'fp' && k[1] === 'list' && typeof k[2] === 'string') for (const e of patchRow(k[2], row.id, row)) for (const [at, was] of qc.getQueriesData<unknown>({ queryKey: e.key })) if (was !== undefined) qc.setQueryData(at, e.change(was))
}
/** busy: the same press is still running. cancelled: the person said no. not-done: refused, failed or not theirs; the error stands on the row. */
export type Outcome = 'done' | 'submitted' | 'held' | 'busy' | 'cancelled' | 'not-done'
/** What one row shows: the pressed label while it runs, and the error where it happened. */
export interface Press { verb: VerbId; working: boolean; error: ApiError | null; retry: () => Promise<Outcome> }
export type Presses = ReadonlyMap<string, Press>
export const joinPresses = (...all: readonly Presses[]): Presses => new Map(all.flatMap((m) => [...m]).sort(([, a], [, b]) => Number(a.working) - Number(b.working)))
export interface GoOptions {
  row?: Allowed | null
  /** A form: the server's field errors are thrown to it. */
  throws?: boolean
  /** The reason, where the template already asked for it. */
  note?: string | null
  /** A form gives one key per draft, so the same draft is never made twice and the next one is never mistaken for it. */
  idem?: string
}
interface Sending { idem: string; confirm: string | null; mode: 'do' | 'submit'; note: string | null; throws: boolean; /** Whoever pressed is still here to be shown what moved. */ reask: boolean; slot: string }
const NONE: Presses = new Map()
const idOf = (v: unknown): string => (isRec(v) && typeof v['id'] === 'string' ? v['id'] : '')

export function useAct<V, R, K extends VerbId>(def: Act<V, R, K>) {
  const qc = useQueryClient(), host = useContext(ActHostContext)
  const [on, setOn] = useState<Presses>(NONE)
  const busy = useRef(new Set<string>()), here = useRef(true), last = useRef(new Map<string, { v: V; p: Sending }>()), latest = useRef<Act<V, R, K>>(def), again = useRef<(id: string) => Promise<Outcome>>(async () => 'not-done')
  useLayoutEffect(() => { latest.current = def })
  useEffect(() => { here.current = true; return () => { here.current = false } }, [])
  const show = useCallback((id: string, p: { working: boolean; error?: ApiError | null }) => {
    if (!here.current) return
    setOn((m) => {
      const n = new Map(m), error = p.error === undefined ? m.get(id)?.error ?? null : p.error
      if (!p.working && error === null) n.delete(id)
      else n.set(id, { verb: latest.current.verb, working: p.working, error, retry: () => again.current(id) })
      return n
    })
  }, [])
  const release = useCallback((id: string, slot: string) => { busy.current.delete(slot); show(id, { working: false }) }, [show])
  const send = useCallback(async (v: V, p: Sending): Promise<Outcome | Card> => {
    if (!host) return 'not-done'
    const d = latest.current, keys = d.touches(v), id = idOf(v), o = (keepalive: boolean): RunOptions => ({ idem: p.idem, confirm: p.confirm, note: p.note, keepalive })
    last.current.set(id, { v, p })
    await Promise.all(keys.map((queryKey) => qc.cancelQueries({ queryKey })))
    const back = p.mode === 'do' && d.edit && verbOf(d.verb).ask === 'none' ? apply(qc, d.edit(v)) : () => undefined
    const commit = async (keepalive: boolean): Promise<Outcome | Card> => {
      try {
        const res = await d.send(v, o(keepalive)), sub = res.submitted, u = res.undo
        if (sub) { back(); host.receipts.submitted(sub.title ? `${sub.said}: ${sub.title}` : sub.said, sub.id ? async () => host.openDecision(sub.id) : undefined); return 'submitted' }
        if (!res.scheduled) land(qc, keys, res.data)
        const undo = u ? async () => { await d.undo(u.id); back(); await renew(qc, keys) } : undefined
        if (d.hold === null) host.receipts.done(d.receipt(v, res.scheduled ? undefined : res.data), undo, { windowMs: (u?.seconds ?? (res.scheduled ? (d.brand ? 5 : 8) : 300)) * 1000, scheduled: res.scheduled })
        return 'done'
      } catch (e) {
        back()
        const err = asApiError(e), moved = err.problem.code === 'confirm' || err.problem.code === 'changed_since'
        // It has to be asked, or what was shown is not what would happen any more. Nothing was done; it is asked with what the server says now.
        if (moved && p.reask) { const now = cardIn(d.brand, err.problem.current); if (now) return told(now, d.verb) }
        if (err.kind === 'offline' && d.kept && (await host.keep(d.kept(v, o(false))))) { host.receipts.said('Saved on this device. It logs when you are back.'); return 'held' }
        if (here.current && !keepalive) show(id, { working: true, error: err })
        else host.receipts.lost(err.message, async () => { await d.send(v, o(false)); await renew(qc, keys) })
        if (p.throws) throw err
        return 'not-done'
      } finally { void renew(qc, keys) }
    }
    if (d.hold !== null) {
      host.receipts.hold({ line: d.receipt(v, undefined), ms: d.hold, commit: async (k) => { await commit(k); release(id, p.slot) }, cancel: () => { release(id, p.slot); back() } })
      return 'held'
    }
    return commit(false)
  }, [host, qc, release, show])
  /** One press. Its place is taken and its label changed before anything is asked of the server, so a second press finds it busy. */
  const go = useCallback(async (v: V, o: GoOptions = {}): Promise<Outcome> => {
    const d = latest.current, mode = host?.grant(d.verb, o.row) ?? null, id = idOf(v)
    if (!host || mode === null) return 'not-done'
    const slot = `${d.verb} ${id !== '' ? id : o.idem ?? JSON.stringify(v ?? null)}`, verb = verbOf(d.verb)
    if (busy.current.has(slot)) return 'busy'
    busy.current.add(slot)
    show(id, { working: true, error: null })
    let keeps = false
    try {
      const idem = o.idem ?? uuid()
      let note = o.note?.trim() ? o.note.trim() : null, card = d.inHand?.(v) ?? (verb.ask !== 'none' && d.card ? await d.card(v) : null), sentBack = false
      for (;;) {
        const spec = d.spec(v, card), risky = card !== null && (sentBack || (spec !== null && spec.kind !== 'routine'))
        if (verb.ask !== 'none' || risky || (verb.whyNeeded === true && note === null)) {
          if (!spec) throw new ApiError(openProblem(422, { detail: 'There is nobody to send this to yet.' }, null, true))
          const said = await host.confirm(note === null ? spec : { ...spec, note: null }, d.verb, mode)
          if (!said) return 'cancelled'
          note = said.note ?? note
        }
        const out = await send(v, { idem, confirm: card?.confirm ?? null, mode, note, throws: o.throws ?? false, reask: true, slot })
        if (typeof out === 'string') { keeps = out === 'held' && d.hold !== null; return out }
        card = out
        sentBack = true
      }
    } catch (e) {
      const err = asApiError(e)
      show(id, { working: true, error: err })
      if (o.throws) throw err
      return 'not-done'
    } finally { if (!keeps) release(id, slot) }
  }, [host, release, send, show])
  const retry = useCallback(async (id = ''): Promise<Outcome> => {
    const l = last.current.get(id)
    if (!l) return 'not-done'
    if (busy.current.has(l.p.slot)) return 'busy'
    busy.current.add(l.p.slot)
    show(id, { working: true, error: null })
    try { const out = await send(l.v, { ...l.p, throws: false, reask: false }); return typeof out === 'string' ? out : 'not-done' } finally { release(id, l.p.slot) }
  }, [release, send, show])
  useLayoutEffect(() => { again.current = retry })
  const presses = [...on.values()]
  return { go, retry, on, working: presses.some((p) => p.working), error: presses.find((p) => p.error !== null)?.error ?? null, clear: useCallback(() => setOn(NONE), []) }
}
