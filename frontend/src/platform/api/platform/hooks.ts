'use client'
import type { PeekData, SavedView, SearchGroup } from '@/platform/data/ports'
import { key, type ReadDef } from '@/platform/data/query'
import type { Me } from '@/platform/data/wire.pure'
import type { EntityRef, Kind } from '@/platform/lib/entity'
import * as api from './client'

export const me: ReadDef<Me> = { key: key.viewer, fetch: api.me }
export const areas: ReadDef<readonly string[]> = { key: ['fp', 'areas'], fetch: api.areas }
export const counts: ReadDef<Readonly<Record<string, number>>> = { key: key.counts, fetch: api.counts, fresh: 'counts' }
export const peek = (kind: Kind, id: string, surface?: 'today'): ReadDef<PeekData | null> => ({ key: key.part(kind, id, 'peek', surface ? { surface } : {}), fetch: (signal) => api.peek(kind, id, surface, signal) })
export const search = (text: string, scope: 'all' | 'people' | 'records' | 'actions', within?: EntityRef): ReadDef<readonly SearchGroup[]> => ({ key: key.lookup('search', { text, scope, within: within ? `${within.kind}:${within.id}` : null }), fetch: (signal) => api.search(text, scope, within, signal), enabled: text !== '', fresh: 'lookup' })
export const people = (text: string, forWhat?: { client?: string; campaign?: string }): ReadDef<readonly SearchGroup[]> => ({ key: key.lookup('people', { text, ...forWhat }), fetch: (signal) => api.people(text, forWhat, signal), fresh: 'lookup' })
export const records = (text: string, kinds: readonly Kind[], client?: string): ReadDef<readonly SearchGroup[]> => ({ key: key.lookup('records', { text, kinds, client: client ?? null }), fetch: (signal) => api.records(text, kinds, client, signal), fresh: 'lookup' })
export const labels = (): ReadDef<readonly { id: string; name: string }[]> => ({ key: key.lookup('labels'), fetch: api.labels, fresh: 'lookup' })
export const views = (screen: string): ReadDef<readonly SavedView[]> => ({ key: key.lookup('views', { screen }), fetch: (signal) => api.views(screen, signal), fresh: 'lookup' })
