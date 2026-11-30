import table from './addresses.json'

export type Patch = Readonly<Record<string, string | readonly string[] | null>>
/** The query with some keys changed. Every key that is not named stays where it was. null and an empty list take a key away. */
export function patched(search: string, patch: Patch): string {
  const next = new URLSearchParams(), done = new Set<string>()
  const put = (k: string) => { if (done.has(k)) return; done.add(k); const v = patch[k] ?? null; if (v !== null) for (const x of typeof v === 'string' ? [v] : v) next.append(k, x) }
  for (const [k, v] of new URLSearchParams(search)) { if (Object.hasOwn(patch, k)) put(k); else next.append(k, v) }
  for (const k of Object.keys(patch)) put(k)
  const s = next.toString()
  return s === '' ? '' : `?${s}`
}
const words = (path: string): string[] => path.split('/').filter((s) => s !== '')
const decoded = (s: string): string | null => { try { return decodeURIComponent(s) } catch { return null } }
/** The id that follows an address: idAfter('/work/creators/abc/rates', '/work/creators') is 'abc'. null where there is none, or where it cannot be read. */
export function idAfter(path: string, base: string): string | null {
  const p = words(path), b = words(base), id = p[b.length]
  return id !== undefined && b.every((s, i) => p[i] === s) ? decoded(id) : null
}
/** Every address with an id in its path, the longest first. A participant's and a booking's stand in the query, so their parent is not mistaken for them. */
const RECORDS = Object.values(table).flatMap((t) => [t.at, t.brand, t.merchant]).flatMap((a) => { const path = (a ?? '').split(/[?#]/)[0] ?? ''; return path.includes('{id}') ? [words(path)] : [] }).sort((a, b) => b.length - a.length)
/** The same screen at the next record: only the id in the path changes, a tab behind it stays. Where no record address fits, the last part is the id. */
export function stepped(path: string, id: string): string {
  const p = words(path), known = RECORDS.find((r) => r.length <= p.length && r.every((s, i) => s.startsWith('{') || s === p[i])), at = known ? known.indexOf('{id}') : p.length - 1
  return `/${p.map((s, i) => (i === at ? encodeURIComponent(id) : s)).join('/')}`
}
