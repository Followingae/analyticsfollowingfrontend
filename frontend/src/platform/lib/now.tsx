'use client'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { At } from './time.pure'

const MINUTE_MS = 60_000
const Now = createContext<number | null>(null)

/** The time now, for everything that writes a time in words: "3 days", "4m", "Due Thu 17:00", "since 12 Nov". One clock for a whole tree, so every
 *  such word on a page turns over in the same minute, and none of them reads the device by itself.
 *  at: a clock that stands still. The stage and the Kit give the day their stories are told on, so a picture is the same tomorrow.
 *  Left out: the device's clock, read again at every turn of a minute and when the window is looked at again after it was hidden. */
export function NowProvider({ at, children }: { at?: At; children: ReactNode }) {
  const still = at === undefined ? null : new Date(at).getTime()
  const [ticked, setTicked] = useState(() => still ?? Date.now())
  useEffect(() => {
    if (still !== null) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const tick = () => {
      const now = Date.now()
      setTicked(now)
      timer = setTimeout(tick, MINUTE_MS - (now % MINUTE_MS) + 20)
    }
    // A hidden tab is not woken every minute: it reads the clock once when it is looked at again.
    const onShown = () => { clearTimeout(timer); if (document.visibilityState === 'visible') tick() }
    tick()
    document.addEventListener('visibilitychange', onShown)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onShown) }
  }, [still])
  return <Now.Provider value={still ?? ticked}>{children}</Now.Provider>
}

/** Now, in milliseconds, as the helpers of lib/time.pure take it: `past(at, useNow())`. It changes once a minute. No component has a `now` prop and
 *  none reads the device's clock: the lint refuses both ways around this hook. A row of a long list takes the finished words from its parent instead. */
export function useNow(): number {
  const now = useContext(Now)
  if (now === null) throw new Error('useNow is called outside FpRoot: the root of every tree gives the clock.')
  return now
}
