'use client'
import { useEffect, useState, type ComponentType } from 'react'

/** The one line of ours in the layouts of today's pages. It weighs nothing there: this file imports React and nothing else, so a page of today carries no
 *  code of the platform in its first load. With the master unset it never asks for anything. With the master on, the part that works (the session, the
 *  wire, the cookie) is fetched as a chunk of its own after the page stands. A chunk that cannot be fetched changes nothing: today's screen stays. */
export function SwitchSync() {
  const [Live, setLive] = useState<ComponentType | null>(null)
  useEffect(() => {
    let dead = false
    if (process.env.NEXT_PUBLIC_PLATFORM === '1') {
      import('./switch-sync.live').then((m) => { if (!dead) setLive(() => m.SwitchSyncLive) }, () => { /* Offline, or a release went out under this page. The next load asks again. */ })
    }
    return () => { dead = true }
  }, [])
  return Live === null ? null : <Live />
}
