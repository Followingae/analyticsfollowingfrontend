'use client'
import { Popover as Radix } from 'radix-ui'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import type { PopoverAnchorProps, PopoverCloseProps, PopoverContentProps, PopoverProps, PopoverTriggerProps } from './popover.types'

/* A small panel beside what opened it: filters, pickers, a few lines of help. Never a decision. It closes on Escape and on a press outside, and the
   focus returns to its trigger. Composed as Popover > PopoverTrigger + PopoverContent > anything, PopoverClose. */
const PANEL = [
  'z-popover w-fit min-w-60 max-w-[22.5rem] max-h-(--radix-popover-content-available-height) overflow-y-auto rounded-card border border-line bg-overlay p-s4 text-body text-ink shadow-e2 outline-none compact:p-s3 [--fp-ground:var(--fp-overlay)]',
  'data-[state=open]:animate-[fp-pop_var(--fp-d-fast)_var(--fp-ease-emphasis)] data-[state=closed]:animate-[fp-fade-out_var(--fp-d-instant)_var(--fp-ease-standard)_forwards]',
  // Under 48rem the mark data-fp-sheet moves it to the bottom edge (foundations/scope.css): as wide as the window, over a light scrim, above the home indicator.
  'max-md:w-full max-md:max-w-none max-md:max-h-[80dvh] max-md:rounded-b-none max-md:rounded-t-sheet max-md:border-x-0 max-md:border-b-0 max-md:pb-[max(var(--fp-s4),env(safe-area-inset-bottom))]',
  'max-md:shadow-[0_0_0_100vmax_var(--fp-scrim-sheet)] max-md:data-[state=open]:animate-[fp-sheet-up_var(--fp-d-slow)_var(--fp-ease-emphasis)] max-md:data-[state=closed]:animate-[fp-sheet-up-out_var(--fp-d-base)_var(--fp-ease-standard)_forwards]',
].join(' ')

export function Popover(props: PopoverProps) { return <Radix.Root {...props} /> }
export function PopoverTrigger(props: PopoverTriggerProps) { return <Radix.Trigger {...props} /> }
export function PopoverAnchor(props: PopoverAnchorProps) { return <Radix.Anchor {...props} /> }
export function PopoverContent({ className, ...props }: PopoverContentProps) {
  return <Radix.Portal container={usePortalTarget()}><Radix.Content sideOffset={6} collisionPadding={8} {...props} data-fp-sheet="" className={cn(PANEL, className)} /></Radix.Portal>
}
export function PopoverClose(props: PopoverCloseProps) { return <Radix.Close {...props} /> }
