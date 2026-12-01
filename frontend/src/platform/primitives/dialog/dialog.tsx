'use client'
import { cva } from 'class-variance-authority'
import { Dialog as Radix } from 'radix-ui'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import type { DialogCloseProps, DialogContentProps, DialogDescriptionProps, DialogOverlayProps, DialogPortalProps, DialogProps, DialogTitleProps, DialogTriggerProps } from './dialog.types'

/* A panel in the middle of the window that is answered before anything else. Radix keeps the focus inside, gives it back to what opened it and closes
   the top layer on Escape. Composed as Dialog > DialogPortal > DialogOverlay + DialogContent > DialogTitle, DialogDescription, anything, DialogClose.
   The panel has no padding of its own: a header, a body that scrolls and a foot place themselves in its column. */
const SCRIM = 'fixed inset-0 z-overlay bg-scrim data-[state=open]:animate-[fp-fade_var(--fp-d-base)_var(--fp-ease-standard)] data-[state=closed]:animate-[fp-fade-out_var(--fp-d-fast)_var(--fp-ease-standard)_forwards]'
const PANEL = [
  'fixed inset-0 z-overlay m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-sheet bg-overlay text-body text-ink shadow-e2 outline-none [--fp-ground:var(--fp-overlay)]',
  'data-[state=open]:animate-[fp-dialog_var(--fp-d-base)_var(--fp-ease-emphasis)] data-[state=closed]:animate-[fp-exit_var(--fp-d-fast)_var(--fp-ease-standard)_forwards]',
  // Under 48rem: a sheet at the bottom edge, above the home indicator.
  'max-md:top-auto max-md:m-0 max-md:max-h-[calc(100dvh-3rem)] max-md:w-full max-md:max-w-none max-md:rounded-b-none max-md:pb-[env(safe-area-inset-bottom)] max-md:data-[state=open]:animate-[fp-sheet-up_var(--fp-d-slow)_var(--fp-ease-emphasis)] max-md:data-[state=closed]:animate-[fp-sheet-up-out_var(--fp-d-base)_var(--fp-ease-standard)_forwards]',
].join(' ')
const panel = cva(PANEL, {
  variants: { size: { sm: 'max-w-(--fp-w-dialog-s)', md: 'max-w-(--fp-w-dialog)', quick: 'max-w-(--fp-w-dialog-m)', lg: 'max-w-(--fp-w-dialog-l)' } },
  defaultVariants: { size: 'md' },
})

export function Dialog(props: DialogProps) { return <Radix.Root {...props} /> }
export function DialogTrigger(props: DialogTriggerProps) { return <Radix.Trigger {...props} /> }
export function DialogPortal(props: DialogPortalProps) { return <Radix.Portal {...props} container={usePortalTarget()} /> }
export function DialogOverlay({ className, ...props }: DialogOverlayProps) { return <Radix.Overlay {...props} className={cn(SCRIM, className)} /> }
export function DialogContent({ className, size, ...props }: DialogContentProps) { return <Radix.Content {...props} className={cn(panel({ size }), className)} /> }
export function DialogTitle({ className, ...props }: DialogTitleProps) { return <Radix.Title {...props} className={cn('text-heading text-ink', className)} /> }
export function DialogDescription({ className, ...props }: DialogDescriptionProps) { return <Radix.Description {...props} className={cn('text-small text-ink-2', className)} /> }
export function DialogClose(props: DialogCloseProps) { return <Radix.Close {...props} /> }
