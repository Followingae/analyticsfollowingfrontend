'use client'
import { Drawer as Vaul } from 'vaul'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import type { DrawerCloseProps, DrawerContentProps, DrawerDescriptionProps, DrawerHandleProps, DrawerOverlayProps, DrawerPortalProps, DrawerProps, DrawerTitleProps } from './drawer.types'

/* The parts themselves, in a file of their own so that the package that drags is fetched when a drawer first opens. Only drawer.tsx imports this. */
const PANEL = [
  'fixed inset-x-0 bottom-0 z-overlay flex max-h-[calc(100dvh-3rem)] flex-col overflow-hidden rounded-t-sheet bg-overlay pb-[env(safe-area-inset-bottom)] text-body text-ink shadow-e2 outline-none [--fp-ground:var(--fp-overlay)]',
  // The package slides the panel in by its own height. Calm sets the travel to nothing, and then so does this.
  '[--initial-transform:min(100%,calc(var(--fp-travel)*1000))]',
].join(' ')

export function Root(props: DrawerProps) { return <Vaul.Root {...props} /> }
export function Mount(props: DrawerPortalProps) { return <Vaul.Portal {...props} container={usePortalTarget()} /> }
export function Overlay({ className, ...props }: DrawerOverlayProps) { return <Vaul.Overlay {...props} className={cn('fixed inset-0 z-overlay bg-scrim', className)} /> }
export function Content({ className, ...props }: DrawerContentProps) { return <Vaul.Content {...props} className={cn(PANEL, className)} /> }
// The package paints its handle itself, in a colour of its own, so ours is marked important.
export function Handle({ className, ...props }: DrawerHandleProps) { return <Vaul.Handle {...props} className={cn('mt-s2 shrink-0 bg-line-strong! opacity-100!', className)} /> }
export function Title({ className, ...props }: DrawerTitleProps) { return <Vaul.Title {...props} className={cn('text-heading text-ink', className)} /> }
export function Description({ className, ...props }: DrawerDescriptionProps) { return <Vaul.Description {...props} className={cn('text-small text-ink-2', className)} /> }
export function Close(props: DrawerCloseProps) { return <Vaul.Close {...props} /> }
