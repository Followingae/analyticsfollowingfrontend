'use client'
import { useQueryClient, type QueryClient, type QueryKey } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { startLive, type Hint } from '@/platform/data/live'
import { LiveContext, type LiveDoor } from '@/platform/data/live-door'
import { key, renew } from '@/platform/data/query'
import { openLive, since } from '@/platform/data/stream'

const COUNTS_MS = 5_000
/** The one connection of a root. It stands while a screen that asked for it is open, and tells the reads what to ask again.
 *  A hint is never data: what is on screen is read again through its own address and permission, and everything else is only marked old. */
function makeDoor(qc: QueryClient): LiveDoor {
  const heard = new Set<() => void>(), at = new Map<string, number>()
  let joined = 0, stop: (() => void) | null = null, counted = 0, later = 0
  const counts = () => {
    const wait = counted + COUNTS_MS - Date.now()
    if (wait > 0) { if (later === 0) later = window.setTimeout(() => { later = 0; counts() }, wait); return }
    counted = Date.now()
    void qc.invalidateQueries({ queryKey: key.counts })
  }
  const onHints = (hints: readonly Hint[]) => {
    const now = Date.now(), keys: QueryKey[] = []
    for (const h of hints) { at.set(`${h.kind}:${h.id}`, now); keys.push(key.one(h.kind, h.id), key.lists(h.kind)) }
    void renew(qc, keys)
    counts()
    heard.forEach((f) => f())
  }
  // The server could not keep the changes apart: every read of ours is read again once, those on screen now and the others when they are next shown.
  const onResync = () => { void renew(qc, [['fp']]) }
  return {
    join: () => {
      joined += 1
      if (stop === null) stop = startLive({ open: openLive, since, onHints, onResync })
      return () => { joined -= 1; if (joined === 0) { stop?.(); stop = null; window.clearTimeout(later); later = 0 } }
    },
    subscribe: (f) => { heard.add(f); return () => { heard.delete(f) } },
    heard: (kind, id) => at.get(`${kind}:${id}`) ?? null,
  }
}
/** Around the pages of the console, inside the root. Nothing is opened until a screen calls useLive(). */
export function LiveProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient(), [door] = useState(() => makeDoor(qc))
  return <LiveContext.Provider value={door}>{children}</LiveContext.Provider>
}
