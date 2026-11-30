'use client'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useMemo } from 'react'
import { patched, stepped, type Patch } from './url.pure'

export interface Address {
  path: string
  get: (key: string) => string | null
  all: (key: string) => readonly string[]
  /** replace for typing and filters, push for what Back should close. Keys that are not named stay. */
  set: (patch: Patch, how: 'replace' | 'push') => void
  /** The next record of the same screen. The list stays one Back away. Leaving a page is ports.go or a link. */
  step: (id: string) => void
}
/** A change that was asked for and is not drawn yet, so two changes of one press add up. from: the address it was based on. */
let waiting: { from: string; to: string } | null = null

/** The address of the open page, changed through the History API, so no page is asked for. */
export function useAddress(): Address {
  const path = usePathname(), search = useSearchParams().toString(), here = search === '' ? path : `${path}?${search}`
  useEffect(() => { waiting = null }, [here])
  return useMemo<Address>(() => {
    const query = new URLSearchParams(search)
    const go = (how: 'replace' | 'push', next: (at: string, query: string) => string) => {
      const now = waiting !== null && waiting.from === here ? waiting.to : here, cut = now.indexOf('?')
      const to = cut === -1 ? next(now, '') : next(now.slice(0, cut), now.slice(cut))
      if (to === now) return
      waiting = { from: here, to }
      if (how === 'push') window.history.pushState(null, '', to)
      else window.history.replaceState(null, '', to)
    }
    return {
      path, get: (k) => query.get(k), all: (k) => query.getAll(k),
      set: (patch, how) => go(how, (at, q) => `${at}${patched(q, patch)}`),
      step: (id) => go('replace', (at, q) => `${stepped(at, id)}${q}`),
    }
  }, [path, search, here])
}
