'use client'
import { useSyncExternalStore } from 'react'
import type { AreaKey } from './areas'
import { COOKIE, LIVE } from './rules'

const heard = new Set<() => void>()
export const readAreas = (): string => document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? ''
/** Makes the cookie equal to the server's answer, for the areas whose pages exist. Returns what changed. The cookie only picks which screen is drawn, never what a person may read.
 *  The list of areas is given, because this file is in the bundle of every page with a slot and must not carry their addresses. */
export function writeAreas(keys: readonly string[], ready: ReadonlySet<string>): string[] {
  const next = keys.filter((k) => ready.has(k)).sort(), before = readAreas().split('.').filter(Boolean)
  if (next.join('.') === before.join('.')) return []
  document.cookie = `${COOKIE}=${next.join('.')}; path=/; max-age=${next.length ? 31_536_000 : 0}; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`
  heard.forEach((f) => f())
  return [...new Set([...next, ...before])].filter((k) => next.includes(k) !== before.includes(k))
}
const subscribe = (f: () => void) => { heard.add(f); return () => { heard.delete(f) } }
/** For slots on today's pages. The first paint is always off, because the server has no cookie here. */
export function useArea(key: AreaKey): boolean {
  const on = useSyncExternalStore(subscribe, readAreas, () => '')
  return LIVE && on.split('.').includes(key)
}
