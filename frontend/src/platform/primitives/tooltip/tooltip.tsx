'use client'
import { Tooltip as Radix } from 'radix-ui'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import type { TooltipContentProps, TooltipProps, TooltipProviderProps, TooltipTriggerProps } from './tooltip.types'

/* One short line about the thing the pointer rests on or the focus is on. Never the only home of something a person needs.
   Composed as TooltipProvider (once, in the root) > Tooltip > TooltipTrigger + TooltipContent.
   The bubble is said as the description of its trigger and through nothing else: it is hidden from a reader that walks the page, which would
   otherwise find the same words a second time, loose at the end of the page. */
const BUBBLE = [
  'z-tooltip w-fit max-w-(--fp-w-tooltip) rounded-control bg-ink px-[0.625rem] py-[0.375rem] text-small text-ink-inverse [--fp-ground:var(--fp-ink)]',
  'animate-[fp-fade_var(--fp-d-fast)_var(--fp-ease-standard)] data-[state=closed]:animate-[fp-fade-out_var(--fp-d-instant)_var(--fp-ease-standard)_forwards]',
].join(' ')

export function TooltipProvider(props: TooltipProviderProps) { return <Radix.Provider delayDuration={400} skipDelayDuration={300} {...props} /> }
export function Tooltip(props: TooltipProps) { return <Radix.Root {...props} /> }
export function TooltipTrigger(props: TooltipTriggerProps) { return <Radix.Trigger {...props} /> }
export function TooltipContent({ className, ...props }: TooltipContentProps) {
  return <Radix.Portal container={usePortalTarget()}><Radix.Content aria-hidden sideOffset={6} collisionPadding={8} {...props} className={cn(BUBBLE, className)} /></Radix.Portal>
}
