'use client'
import { lazy, Suspense } from 'react'
import type * as parts from './drawer-parts'
import type { DrawerCloseProps, DrawerContentProps, DrawerDescriptionProps, DrawerHandleProps, DrawerOverlayProps, DrawerPortalProps, DrawerProps, DrawerTitleProps } from './drawer.types'

/* A panel at the bottom edge of a phone that follows the finger: what a dialog is where a hand holds the screen. The package that drags is fetched when
   a drawer first opens, or when warmDrawer is called, and by nothing else, so a page that never opens one never pays for it.
   Composed as Drawer > DrawerPortal > DrawerOverlay + DrawerContent > DrawerHandle, DrawerTitle, DrawerDescription, anything, DrawerClose.
   The panel has no padding of its own: a header, a body that scrolls and a foot place themselves in its column. */
type Parts = typeof parts
let asked: Promise<Parts> | null = null, here = false
/** One fetch for every part. A fetch that failed is forgotten, so the next one asks again. */
function load(): Promise<Parts> {
  asked ??= import('./drawer-parts').then((m) => { here = true; return m }, (e: unknown) => { asked = null; throw e })
  return asked
}
const part = <K extends keyof Parts>(name: K) => lazy(() => load().then((m) => ({ default: m[name] })))
const Root = part('Root'), Mount = part('Mount'), Overlay = part('Overlay'), Content = part('Content'), Handle = part('Handle'), Title = part('Title'), Description = part('Description'), Close = part('Close')

/** Fetches the drawer before it is asked for: call it when the pointer or the focus comes to what opens one. */
export function warmDrawer(): void {
  // A warm-up that failed says nothing here: the drawer asks again when it opens, and that failure is shown by the boundary around it.
  load().catch(() => undefined)
}
export function Drawer(props: DrawerProps) {
  if (!props.open && !here) return null
  return <Suspense fallback={null}><Root {...props} /></Suspense>
}
export function DrawerPortal(props: DrawerPortalProps) { return <Mount {...props} /> }
export function DrawerOverlay(props: DrawerOverlayProps) { return <Overlay {...props} /> }
export function DrawerContent(props: DrawerContentProps) { return <Content {...props} /> }
export function DrawerHandle(props: DrawerHandleProps) { return <Handle {...props} /> }
export function DrawerTitle(props: DrawerTitleProps) { return <Title {...props} /> }
export function DrawerDescription(props: DrawerDescriptionProps) { return <Description {...props} /> }
export function DrawerClose(props: DrawerCloseProps) { return <Close {...props} /> }
