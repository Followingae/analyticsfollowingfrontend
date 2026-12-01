import { ApiError } from '@/platform/data/http'
import type { List, Read } from '@/platform/data/query'
import { openProblem } from '@/platform/data/wire.pure'
import type { EntityRef, Kind } from '@/platform/lib/entity'
import { NOW } from './clock'

/* The shared builders of core and templates: reads and lists in every state a block can be in, the brief's fictional people and clients as references,
   and the two texts every story is also told with. Stories only. Nothing here asks a server, a clock or a die. */
const nothing = (): void => undefined
const AT = Date.parse(NOW)

/** A read that answered. total: what the server counted, where it counts. */
export const ready = <T>(data: T, total: number | null = null): Read<T> => ({ status: 'ready', data, meta: { next: null, total, asOf: NOW }, at: AT, stale: false, retry: nothing, fetching: false })
/** A read that answered a while ago and whose refresh failed: what is shown is older than it should be. */
export const stale = <T>(data: T): Read<T> => ({ status: 'ready', data, meta: { next: null, total: null, asOf: NOW }, at: AT - 600_000, stale: true, retry: nothing, fetching: false })
/** A read that has not answered. seed: what the row that opened it already knew. */
export const loading = <T>(seed: Partial<T> | null = null): Read<T> => ({ status: 'loading', seed, retry: nothing, fetching: true })
/** A read that failed. 500: the server broke. 0: the request never left. 403: not part of the role. 404: not there. */
export const failed = <T>(status: 500 | 0 | 403 | 404 = 500): Read<T> => ({ status: 'failed', error: new ApiError(openProblem(status, null, status === 0 ? null : 'req_story_1')), seed: null, retry: nothing, fetching: false })

const listed = <R>(read: Read<readonly R[]>, total: number | null, next: string | null): List<R> => ({ read, previous: false, total, next, loadingMore: false, more: nothing, newer: 0, restart: nothing })
/** A list that answered with these rows. total: more than the rows that are loaded, where the list goes on. */
export const listOf = <R>(rows: readonly R[], total: number = rows.length): List<R> => listed(ready(rows, total), total, total > rows.length ? 'next' : null)
export const listLoading = <R>(): List<R> => listed(loading<readonly R[]>(), null, null)
export const listFailed = <R>(status: 500 | 0 | 403 | 404 = 500): List<R> => listed(failed<readonly R[]>(status), null, null)

/** So many things, each made from its place in the row. */
export const many = <T>(count: number, make: (i: number) => T): T[] => Array.from({ length: count }, (_, i) => make(i))

/** A name of 60 characters, for the story "long-name". */
export const LONG_NAME = 'Sara Haddad of the Summer Launch and the Autumn Range Studio'
/** A figure of nine digits, for the story "long-name". */
export const NINE_DIGITS = 123_456_789
/** A name and a sentence in Arabic, for the story "arabic". */
export const ARABIC_NAME = 'سارة حداد'
export const ARABIC_LINE = 'المحتوى جاهز للمراجعة اليوم.'

/** A reference to a record, as the server sends one. Its id is made from its name, so two stories name the same record the same way. */
export const ref = (kind: Kind, name: string, more: Partial<Pick<EntityRef, 'image' | 'parent'>> = {}): EntityRef => ({ kind, id: `${kind}_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`, name, ...more })
/** The five people of every story. None of them is anybody. */
export const SARA: EntityRef = ref('person', 'Sara Haddad')
export const OMAR: EntityRef = ref('person', 'Omar Khalil')
export const LINA: EntityRef = ref('person', 'Lina Aziz')
export const NOURA: EntityRef = ref('person', 'Noura Saeed')
export const YOUSEF: EntityRef = ref('person', 'Yousef Rahman')
export const PEOPLE: readonly EntityRef[] = [SARA, OMAR, LINA, NOURA, YOUSEF]
/** The client and the campaign of every story. */
export const BRAND_CO: EntityRef = ref('client', 'Brand Co')
export const SUMMER_LAUNCH: EntityRef = ref('campaign', 'Summer Launch')
/** One of the five as a creator, for lists led by a face. */
export const creatorRef = (i: number): EntityRef => { const p = PEOPLE[i % PEOPLE.length] ?? SARA; return { kind: 'creator', id: `creator_${i}`, name: p.name } }
