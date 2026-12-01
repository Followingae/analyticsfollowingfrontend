'use client'
import { cva } from 'class-variance-authority'
import { Dialog as Radix } from 'radix-ui'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import type { SheetCloseProps, SheetContentProps, SheetDescriptionProps, SheetOverlayProps, SheetPortalProps, SheetProps, SheetTitleProps, SheetTriggerProps } from './sheet.types'

/* A panel at the end edge, as high as the window, over a light scrim. Radix keeps the focus inside, gives it back to what opened it and closes the
   top layer on Escape. Composed as Sheet > SheetPortal > SheetOverlay + SheetContent > SheetTitle, SheetDescription, anything, SheetClose.
   The panel has no padding of its own: a header, a body that scrolls and a foot place themselves in its column. */
const SCRIM = 'fixed inset-0 z-overlay bg-scrim-sheet data-[state=open]:animate-[fp-fade_var(--fp-d-base)_var(--fp-ease-standard)] data-[state=closed]:animate-[fp-fade-out_var(--fp-d-base)_var(--fp-ease-standard)_forwards]'
const PANEL = [
  'fixed inset-y-0 end-0 z-overlay flex w-full flex-col overflow-hidden rounded-s-sheet bg-overlay text-body text-ink shadow-e2 outline-none [--fp-ground:var(--fp-overlay)]',
  'data-[state=open]:animate-[fp-sheet-right_var(--fp-d-slow)_var(--fp-ease-emphasis)] data-[state=closed]:animate-[fp-sheet-right-out_var(--fp-d-base)_var(--fp-ease-standard)_forwards]',
  // Under 48rem: the whole window, inside the safe areas.
  'max-md:max-w-none max-md:rounded-none max-md:pt-[env(safe-area-inset-top)] max-md:pb-[env(safe-area-inset-bottom)]',
].join(' ')
const panel = cva(PANEL, {
  variants: { size: { sm: 'max-w-(--fp-w-sheet-s)', md: 'max-w-(--fp-w-sheet-m)', lg: 'max-w-(--fp-w-sheet)', wide: 'max-w-(--fp-w-sheet-wide)' } },
  defaultVariants: { size: 'lg' },
})

export function Sheet(props: SheetProps) { return <Radix.Root {...props} /> }
export function SheetTrigger(props: SheetTriggerProps) { return <Radix.Trigger {...props} /> }
export function SheetPortal(props: SheetPortalProps) { return <Radix.Portal {...props} container={usePortalTarget()} /> }
export function SheetOverlay({ className, ...props }: SheetOverlayProps) { return <Radix.Overlay {...props} className={cn(SCRIM, className)} /> }
export function SheetContent({ className, size, ...props }: SheetContentProps) { return <Radix.Content {...props} className={cn(panel({ size }), className)} /> }
export function SheetTitle({ className, ...props }: SheetTitleProps) { return <Radix.Title {...props} className={cn('text-heading text-ink', className)} /> }
export function SheetDescription({ className, ...props }: SheetDescriptionProps) { return <Radix.Description {...props} className={cn('text-small text-ink-2', className)} /> }
export function SheetClose(props: SheetCloseProps) { return <Radix.Close {...props} /> }
