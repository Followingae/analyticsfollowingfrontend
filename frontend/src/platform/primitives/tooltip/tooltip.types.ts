import type { ComponentProps } from 'react'
import type { Tooltip } from 'radix-ui'

/** Stands once in a root. The first tooltip opens after 400 ms; within 300 ms of one closing the next opens at once, unless `delayDuration` and
 *  `skipDelayDuration` say otherwise. */
export type TooltipProviderProps = ComponentProps<typeof Tooltip.Provider>
/** Holds whether it is open, and draws nothing. */
export type TooltipProps = ComponentProps<typeof Tooltip.Root>
/** What it belongs to: one element that can take the focus, because it opens on focus too. */
export type TooltipTriggerProps = ComponentProps<typeof Tooltip.Trigger>
/** The bubble, 280 wide at most, without an arrow. It mounts itself in the place of the scope it is opened in, stands 6px from its trigger and keeps
 *  8px from the edge of the window. It never opens for a finger. It is said as the description of its trigger and is hidden from a reader that
 *  walks the page (aria-hidden), so its words are not found twice. */
export type TooltipContentProps = ComponentProps<typeof Tooltip.Content>
