'use client'
import { useEffect } from 'react'
import { API_BASE, authFetch } from '@/platform/bridge/http'
import { useSession } from '@/platform/bridge/session'
import { API_ROOT, PATH, openAreas, openEnvelope } from '@/platform/data/wire.pure'
import { writeAreas } from './on'
import { LIVE, OUTSIDE, PREVIEW, touches } from './rules'

/** The part of SwitchSync that works, fetched after the page stands and only when the master is on. Asks which areas are on for this person and keeps the cookie equal to the answer. A failure changes nothing: the screen they are on stays.
 *  The page is reloaded at most once, only when its own address has another owner now, and never over something somebody has typed or opened. */
export function SwitchSyncLive() {
  const { status, home } = useSession()
  useEffect(() => {
    if (!LIVE || status === 'loading') return
    const team = home.startsWith('/work')
    if (!team && !OUTSIDE) return
    if (status === 'out') { writeAreas([], new Set()); return }
    let dead = false, typed = '', asked = 0
    const onInput = () => { typed = location.pathname }
    const ask = async () => {
      if (Date.now() - asked < 5_000) return
      asked = Date.now()
      try {
        const { AREAS } = await import('./areas') // a chunk of its own: no page of today carries every address
        if (dead) return
        let keys: readonly string[] | null = PREVIEW
        if (keys === null) {
          const res = await authFetch(API_BASE + API_ROOT + (team ? '' : '/brand') + PATH.areas)
          if (dead || !res.ok) return
          keys = openAreas(openEnvelope(res.status, await res.json()).data)
        }
        const changed = writeAreas(keys, new Set(AREAS.filter((a) => a.ready).map((a) => a.key))), busy = typed === location.pathname || document.querySelector('[data-fp-dirty],[role="dialog"],[role="alertdialog"]') !== null
        if (!busy && changed.some((k) => touches(AREAS, k, location.pathname))) location.reload()
      } catch { return /* Signed out, offline, or the endpoint is not there yet. Today's screen stays. */ }
    }
    void ask()
    const onFocus = () => { void ask() }
    window.addEventListener('focus', onFocus)
    document.addEventListener('input', onInput, true)
    return () => { dead = true; window.removeEventListener('focus', onFocus); document.removeEventListener('input', onInput, true) }
  }, [status, home])
  return null
}
