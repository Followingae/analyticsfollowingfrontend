'use client'
import { QueryClient, keepPreviousData, useInfiniteQuery, useQuery, useQueryClient, type InfiniteData, type Query, type QueryKey } from '@tanstack/react-query'
import { useMemo } from 'react'
import { ApiError, asApiError } from './http'
import type { Envelope, Meta } from './wire.pure'

/** The platform has its own client: the app-wide one retries every mutation once, which can send twice. */
export const makeClient = (): QueryClient => new QueryClient({
  defaultOptions: {
    queries: { staleTime: 15_000, gcTime: 30 * 60_000, refetchOnWindowFocus: true, retry: (n, e) => n < 2 && e instanceof ApiError && (e.kind === 'offline' || e.kind === 'server') },
    mutations: { retry: false, networkMode: 'always' },
  },
})
/** How a read stays fresh. A screen picks a class, never a number. */
export const FRESH = { list: { staleTime: 15_000 }, record: { staleTime: 15_000 }, board: { staleTime: 0, refetchInterval: 10_000 }, counts: { staleTime: 5_000 }, file: { staleTime: 240_000, gcTime: 240_000, refetchInterval: 240_000, refetchOnWindowFocus: false }, lookup: { staleTime: 600_000, refetchOnWindowFocus: false } } as const
export const key = {
  lists: (entity: string) => ['fp', 'list', entity] as const,
  list: (entity: string, params: object) => ['fp', 'list', entity, params] as const,
  one: (entity: string, id: string) => ['fp', 'one', entity, id] as const,
  part: (entity: string, id: string, part: string, params: object = {}) => ['fp', 'one', entity, id, part, params] as const,
  viewer: ['fp', 'viewer'] as const, counts: ['fp', 'counts'] as const, lookup: (name: string, params: object = {}) => ['fp', 'lookup', name, params] as const,
}
/** What a list is asked with: the address, read by core/lists/list-state. The same address is the same cached list. */
export type ListQuery = Readonly<Record<string, string | readonly string[] | null>>
export interface ReadDef<T> { key: QueryKey; fetch: (signal: AbortSignal) => Promise<Envelope<T>>; fresh?: keyof typeof FRESH; enabled?: boolean; /** What the row that opened it already knew. The header draws it until the record is here; nothing else does. */ seed?: Partial<T> | undefined }
export interface ListDef<R> { key: QueryKey; fetch: (cursor: string | null, signal: AbortSignal) => Promise<Envelope<readonly R[]>>; fresh?: keyof typeof FRESH; enabled?: boolean }
export type Read<T> =
  | { status: 'loading'; seed: Partial<T> | null; retry: () => void; fetching: boolean }
  | { status: 'failed'; error: ApiError; seed: Partial<T> | null; retry: () => void; fetching: boolean }
  | { status: 'ready'; data: T; meta: Meta; at: number; /** The last refresh failed: what is shown is older than "at" says it should be. */ stale: boolean; retry: () => void; fetching: boolean }
const NO_META: Meta = { next: null, total: null, asOf: null }
export function useRead<T>(d: ReadDef<T>): Read<T> {
  const q = useQuery({ queryKey: d.key, queryFn: ({ signal }) => d.fetch(signal), enabled: d.enabled ?? true, ...FRESH[d.fresh ?? 'record'] })
  const base = { retry: () => { void q.refetch() }, fetching: q.isFetching }, seed = d.seed ?? null
  if (q.data) return { status: 'ready', data: q.data.data, meta: q.data.meta, at: q.dataUpdatedAt, stale: q.isError, ...base }
  return q.error ? { status: 'failed', error: asApiError(q.error), seed, ...base } : { status: 'loading', seed, ...base }
}
export interface List<R> {
  read: Read<readonly R[]>
  /** The rows still belong to the filter before: they are dimmed, total is null, and nothing may be done with them until the new ones are here. */
  previous: boolean
  total: number | null
  next: string | null
  loadingMore: boolean
  more: () => void
  /** Rows at the top of a long list that were not there when it was read. LiveMarker says the number and restart() reads the list again from its first page. */
  newer: number
  restart: () => void
}
/** A list of more pages than this is not read again page by page: one press on a row would start one request for each of them. */
const SHORT = 2
type Pages<R> = InfiniteData<Envelope<readonly R[]>, string | null>
const pagesOf = (q: Query<unknown, Error, unknown, QueryKey> | Query): number => { const d = q.state.data; return typeof d === 'object' && d !== null && 'pages' in d && Array.isArray(d.pages) ? d.pages.length : 0 }
export function useList<R extends { id: string }>(d: ListDef<R>): List<R> {
  const qc = useQueryClient(), fresh = FRESH[d.fresh ?? 'list'], enabled = d.enabled ?? true, short = (q: Query<Envelope<readonly R[]>, Error, Pages<R>, QueryKey>) => ((q.state.data as Pages<R> | undefined)?.pages.length ?? 0) <= SHORT
  const q = useInfiniteQuery<Envelope<readonly R[]>, Error, Pages<R>, QueryKey, string | null>({
    queryKey: d.key, queryFn: ({ pageParam, signal }) => d.fetch(pageParam, signal), initialPageParam: null, getNextPageParam: (last) => last.meta.next, enabled, placeholderData: keepPreviousData, ...fresh,
    refetchOnWindowFocus: short as never, refetchOnReconnect: short as never, refetchOnMount: short as never,
  })
  const pages = q.data?.pages, last = pages?.at(-1), previous = q.isPlaceholderData, long = (pages?.length ?? 0) > SHORT && !previous
  const head = useQuery({ queryKey: [...d.key, 'head'], queryFn: ({ signal }) => d.fetch(null, signal), enabled: enabled && long, staleTime: fresh.staleTime, initialData: long ? pages?.[0] : undefined, initialDataUpdatedAt: long ? q.dataUpdatedAt : undefined })
  const rows = useMemo(() => pages?.flatMap((p) => p.data), [pages])
  const newer = useMemo(() => { if (!long || !rows || !head.data) return 0; const known = new Set(rows.map((r) => r.id)); return head.data.data.filter((r) => !known.has(r.id)).length }, [long, rows, head.data])
  const base = { retry: () => { void q.refetch() }, fetching: q.isFetching }
  const read: Read<readonly R[]> = rows ? { status: 'ready', data: rows, meta: last?.meta ?? NO_META, at: q.dataUpdatedAt, stale: q.isError, ...base } : q.error ? { status: 'failed', error: asApiError(q.error), seed: null, ...base } : { status: 'loading', seed: null, ...base }
  return {
    read, previous, newer, total: previous ? null : pages?.[0]?.meta.total ?? null, next: previous ? null : last?.meta.next ?? null, loadingMore: q.isFetchingNextPage,
    more: () => { if (q.hasNextPage && !q.isFetchingNextPage && !previous) void q.fetchNextPage() },
    restart: () => { qc.setQueryData<Pages<R>>(d.key, (x) => x && { pages: x.pages.slice(0, 1), pageParams: x.pageParams.slice(0, 1) }); void q.refetch() },
  }
}
/** What an action touched is read again. A long list is only marked old: its row was patched from the answer, and its head says what is new. */
export async function renew(qc: QueryClient, keys: readonly QueryKey[]): Promise<void> {
  for (const queryKey of keys) void qc.invalidateQueries({ queryKey, refetchType: 'none', predicate: (q) => pagesOf(q) > SHORT })
  await Promise.all(keys.map((queryKey) => qc.invalidateQueries({ queryKey, predicate: (q) => pagesOf(q) <= SHORT })))
}
/** Start a read before it is needed: hover intent, focus, idle. Never throws, never drawn. */
export const warm = <T>(qc: QueryClient, d: ReadDef<T>): void => { void qc.prefetchQuery({ queryKey: d.key, queryFn: ({ signal }) => d.fetch(signal), ...FRESH[d.fresh ?? 'record'] }) }
