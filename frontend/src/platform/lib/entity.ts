import table from './addresses.json'

/** Everything that has a name, a peek and one address for each reader. The addresses are data: the server's link function is generated from the same file. */
export type Kind = keyof typeof table
export type Audience = 'team' | 'brand' | 'merchant'
export interface EntityRef { kind: Kind; id: string; name: string; /** Our own store or nothing: initials are drawn. */ image?: string | null; /** The record it opens inside, for a booking or a participant. */ parent?: string | null }
export const KINDS = Object.keys(table) as Kind[]
const row = (k: Kind): { at: string; orphan: string; brand: string | null; merchant: string | null } => table[k]
/** For the team: "/work/campaigns/{parent}/ladder?creator={id}" with both parts escaped; a missing parent opens the list. For a client or a merchant: their own page, or null, which is plain text.
 *  A log entry's id is its number. */
export function hrefOf(r: Pick<EntityRef, 'kind' | 'id' | 'parent'>): string
export function hrefOf(r: Pick<EntityRef, 'kind' | 'id' | 'parent'>, who: Audience): string | null
export function hrefOf(r: Pick<EntityRef, 'kind' | 'id' | 'parent'>, who: Audience = 'team'): string | null {
  const t = row(r.kind), at = who === 'team' ? (t.at.includes('{parent}') && !r.parent ? t.orphan : t.at) : t[who]
  if (at === null || (who !== 'team' && at.includes('{parent}') && !r.parent)) return null
  return at.replace('{id}', encodeURIComponent(r.id)).replace('{parent}', encodeURIComponent(r.parent ?? ''))
}
/** "creator:abc" of ?open= to its parts. Anything else is null, so a bad link opens the list and nothing more. */
export function openRef(v: string | null): { kind: Kind; id: string } | null {
  const m = v === null ? null : /^([a-z_]+):(.+)$/.exec(v)
  return m?.[1] && m[2] && Object.hasOwn(table, m[1]) ? { kind: m[1] as Kind, id: m[2] } : null
}
