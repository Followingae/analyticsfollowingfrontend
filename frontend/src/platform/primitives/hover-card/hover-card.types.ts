import type { ComponentProps } from 'react'
import type { HoverCard } from 'radix-ui'

/** Holds whether it is open, and draws nothing. Opens 350 ms after the pointer came, or when the focus does, and closes 150 ms after it left both the
 *  trigger and the card, unless `openDelay` and `closeDelay` say otherwise. */
export type HoverCardProps = ComponentProps<typeof HoverCard.Root>
/** The name the card belongs to: a link. A card never holds what a person can reach in no other way, because a finger cannot hover. */
export type HoverCardTriggerProps = ComponentProps<typeof HoverCard.Trigger>
/** The card, 320 wide. It mounts itself in the place of the scope it is opened in, stands 6px from its trigger and keeps 8px from the edge of the window.
 *  Nothing in it takes the focus and a screen reader does not find it (aria-hidden): it only repeats what the page behind the name shows. */
export type HoverCardContentProps = ComponentProps<typeof HoverCard.Content>
