'use client'
import { useEffect, useState } from 'react'
import { LANDED_MS } from './tokens'

/** A page that answers later than this shows its skeleton and then itself, without an arrival. */
export const ARRIVAL_MS = 1_000
/** The screens that were open before in this session, which lives as long as the tab. So Back, a filter or a refresh never plays one again. */
export class Arrivals {
  private readonly seen = new Set<string>()
  private first: string | null = null
  private readonly reloaded: () => boolean
  /** reloaded: the page was read again by the browser, so the screen it opens on was seen already. */
  constructor(reloaded: () => boolean) { this.reloaded = reloaded }
  /** null: not known yet, the data is still on its way. */
  verdict(screen: string, ready: boolean, waited: number): boolean | null {
    this.first ??= screen
    if (this.seen.has(screen) || (screen === this.first && this.reloaded())) return false
    return ready ? waited <= ARRIVAL_MS : null
  }
  mark(screen: string): void { this.seen.add(screen) }
}
const session = new Arrivals(() => performance.getEntriesByType('navigation').some((e) => 'type' in e && e.type === 'reload'))

interface Now { screen: string; since: number; verdict: boolean | null }
const begin = (screen: string, ready: boolean): Now => ({ screen, since: performance.now(), verdict: session.verdict(screen, ready, 0) })
const answer = (n: Now): Now => ({ ...n, verdict: session.verdict(n.screen, true, performance.now() - n.since) })
/** True once per session and screen, from the moment its data is ready until everything has landed. ready: the first answer is here. */
export function useArrival(screen: string, ready: boolean = true): boolean {
  const [state, set] = useState(() => begin(screen, ready))
  const now = state.screen !== screen ? begin(screen, ready) : state.verdict === null && ready ? answer(state) : state
  if (now !== state) set(now)
  const { verdict } = now
  useEffect(() => {
    if (verdict === null) return
    session.mark(screen)
    if (!verdict) return
    const t = setTimeout(() => set((s) => (s.screen === screen ? { ...s, verdict: false } : s)), LANDED_MS)
    return () => clearTimeout(t)
  }, [screen, verdict])
  return verdict === true
}
