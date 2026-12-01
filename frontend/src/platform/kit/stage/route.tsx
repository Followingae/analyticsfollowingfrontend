'use client'
import { useSyncExternalStore } from 'react'
import type { Stories } from '@/platform/kit/define'
import { Frame } from './frame'

const BASE = /^\/(?:work|superadmin)\/system\/kit\/frame\/[^/]+\//
const subscribe = (f: () => void) => { window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f) }
/** The Kit's own frame inside the product: one owner's stories, the module named by the address, the look by its query.
 *  The same Frame the test stage mounts, so a person and a test look at the same thing. */
export function KitRoute({ stories }: { stories: Stories }) {
  const at = useSyncExternalStore(subscribe, () => window.location.pathname + window.location.search, () => '')
  if (at === '') return null
  const url = new URL(at, window.location.origin)
  return <Frame stories={stories} id={decodeURIComponent(url.pathname.replace(BASE, ''))} q={url.searchParams} />
}
