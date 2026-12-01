'use client'
import { HoverCard as Radix } from 'radix-ui'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import type { HoverCardContentProps, HoverCardProps, HoverCardTriggerProps } from './hover-card.types'

/* A card that shows a little more of a name while the pointer rests on it or the focus is on it. Composed as HoverCard > HoverCardTrigger + HoverCardContent.
   Radix takes everything in the card out of the Tab order: it is a convenience for the eye and the pointer. So the card is hidden from a screen reader
   too, which reaches the same facts on the page the name leads to. Whoever makes a card reachable gives it a role and a name and says aria-hidden={false}. */
const CARD = [
  'z-popover w-(--fp-w-peek) max-w-[calc(100vw-1rem)] rounded-card border border-line bg-overlay p-s4 text-body text-ink shadow-e2 outline-none [--fp-ground:var(--fp-overlay)]',
  'data-[state=open]:animate-[fp-fade_var(--fp-d-fast)_var(--fp-ease-standard)] data-[state=closed]:animate-[fp-fade-out_var(--fp-d-instant)_var(--fp-ease-standard)_forwards]',
].join(' ')

export function HoverCard(props: HoverCardProps) { return <Radix.Root openDelay={350} closeDelay={150} {...props} /> }
export function HoverCardTrigger(props: HoverCardTriggerProps) { return <Radix.Trigger {...props} /> }
export function HoverCardContent({ className, ...props }: HoverCardContentProps) {
  return <Radix.Portal container={usePortalTarget()}><Radix.Content aria-hidden sideOffset={6} collisionPadding={8} {...props} className={cn(CARD, className)} /></Radix.Portal>
}
