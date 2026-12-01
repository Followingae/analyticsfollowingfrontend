import { Collapsible as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { CollapsibleContentProps, CollapsibleProps, CollapsibleTriggerProps } from './collapsible.types'

/** The group of a trigger and what it opens. */
export function Collapsible(props: CollapsibleProps) { return <Radix.Root {...props} /> }
/** A real button that says whether it is open and names what it opens. */
export function CollapsibleTrigger(props: CollapsibleTriggerProps) { return <Radix.Trigger {...props} /> }
/** Fades in when opened and is gone at once when closed. Its height is never animated. */
export function CollapsibleContent({ className, ...props }: CollapsibleContentProps) {
  return <Radix.Content className={cn('data-[state=open]:animate-[fp-fade_var(--fp-d-fast)_var(--fp-ease-standard)]', className)} {...props} />
}
