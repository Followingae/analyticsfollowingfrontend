import type { ComponentProps } from 'react'
import type { Popover } from 'radix-ui'

/** Holds whether it is open, and draws nothing. */
export type PopoverProps = ComponentProps<typeof Popover.Root>
/** What opens it. The focus returns here when it closes. */
export type PopoverTriggerProps = ComponentProps<typeof Popover.Trigger>
/** Something else than the trigger to stand beside: a field whose button opens it, a row. */
export type PopoverAnchorProps = ComponentProps<typeof Popover.Anchor>
/** The panel. It mounts itself in the place of the scope it is opened in, stands 6px from its trigger and keeps 8px from the edge of the window.
 *  Under 48rem it is a sheet at the bottom edge. Its padding is 16, and 12 where the density is compact: a class that takes the padding away names
 *  both (`p-0 compact:p-0`). It is a dialog to a screen reader, so it is named: `aria-label`, or `aria-labelledby` of a heading inside. */
export type PopoverContentProps = ComponentProps<typeof Popover.Content>
/** Anything that closes it when pressed. */
export type PopoverCloseProps = ComponentProps<typeof Popover.Close>
