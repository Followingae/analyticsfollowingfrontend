import * as z from 'zod/mini'
import { asApiError, call } from '@/platform/data/http'
import { orNull } from '@/platform/data/small'
import type { Timing } from '@/platform/data/vitals'
import { PATH, openAreas, openMe, type Envelope, type Me } from '@/platform/data/wire.pure'
import type { EntityRef, Kind } from '@/platform/lib/entity'
import { Counts, Groups, Here, Labels, Peek, Views } from './types'

export const me = async (signal: AbortSignal): Promise<Envelope<Me>> => { const e = await call(z.unknown(), 'GET', PATH.me, { signal }); return { ...e, data: openMe(e.data) } }
export const areas = async (signal: AbortSignal): Promise<Envelope<readonly string[]>> => { const e = await call(z.unknown(), 'GET', PATH.areas, { signal }); return { ...e, data: openAreas(e.data) } }
export const counts = (signal: AbortSignal) => call(Counts, 'GET', PATH.counts, { signal })
export const peek = (kind: Kind, id: string, surface: 'today' | undefined, signal: AbortSignal) => orNull(call(Peek, 'GET', `/peek/${kind}/${encodeURIComponent(id)}`, { params: { surface }, signal }))
export const search = (text: string, scope: string, within: EntityRef | undefined, signal: AbortSignal) => call(Groups, 'GET', '/search', { params: { q: text, scope, within: within ? `${within.kind}:${within.id}` : null }, signal })
export const people = (text: string, forWhat: { client?: string; campaign?: string } | undefined, signal: AbortSignal) => call(Groups, 'GET', '/people', { params: { q: text, ...forWhat }, signal })
export const records = (text: string, kinds: readonly Kind[], client: string | undefined, signal: AbortSignal) => call(Groups, 'GET', '/records', { params: { q: text, kinds, client }, signal })
export const labels = (signal: AbortSignal) => call(Labels, 'GET', '/labels', { signal })
export const views = (screen: string, signal: AbortSignal) => call(Views, 'GET', PATH.views, { params: { screen }, signal })
/** This person is looking at that record, and who else is. */
export const here = (kind: Kind, id: string, signal: AbortSignal) => call(Here, 'POST', PATH.here, { body: { kind, id }, signal })
/** One batch when the tab is hidden. Whether it arrives is nobody's business on the screen. */
export async function timings(rows: readonly Timing[]): Promise<void> { try { await call(z.unknown(), 'POST', PATH.timings, { body: { rows }, keepalive: true }) } catch { return /* The next batch is the next measure. */ } }
/** The platform is not there for this person at all: switched off for everybody, or a server that does not know it yet. */
export const isAway = (e: unknown): boolean => { const { kind } = asApiError(e); return kind === 'missing' || kind === 'switched-off' }
