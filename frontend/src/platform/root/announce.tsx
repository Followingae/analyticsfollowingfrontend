'use client'
import { createContext, useContext, useSyncExternalStore } from 'react'

/** What is said to somebody who does not see the page. The same words twice are said twice. */
export interface Announcer { say: (line: string) => void; subscribe: (f: () => void) => () => void; now: () => { line: string; n: number } }
export function makeAnnouncer(): Announcer {
  const heard = new Set<() => void>()
  let now = { line: '', n: 0 }
  return { say: (line) => { now = { line, n: now.n + 1 }; heard.forEach((f) => f()) }, subscribe: (f) => { heard.add(f); return () => { heard.delete(f) } }, now: () => now }
}
export const AnnounceContext = createContext<Announcer['say']>(() => undefined)
export const useAnnounce = (): Announcer['say'] => useContext(AnnounceContext)
/** The one polite region of a root. */
export function LiveRegion({ announcer }: { announcer: Announcer }) {
  const { line, n } = useSyncExternalStore(announcer.subscribe, announcer.now, announcer.now)
  return <div role="status" aria-live="polite" className="sr-only"><span key={n}>{line}</span></div>
}
