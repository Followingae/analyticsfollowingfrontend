import type { ComponentProps } from 'react'
import type { DropdownMenu } from 'radix-ui'

/** Holds whether it is open, and draws nothing. */
export type DropdownMenuProps = ComponentProps<typeof DropdownMenu.Root>
/** The button that opens it. Down and Up open it too, and the focus returns here when it closes. */
export type DropdownMenuTriggerProps = ComponentProps<typeof DropdownMenu.Trigger>
/** The panel, 220 to 280 wide. It mounts itself in the place of the scope it is opened in, stands 6px from its trigger and keeps 8px from the edge of
 *  the window. Under 48rem it is a sheet at the bottom edge with rows of 48. */
export type DropdownMenuContentProps = ComponentProps<typeof DropdownMenu.Content>
/** Rows that belong together. Name it with a DropdownMenuLabel inside. */
export type DropdownMenuGroupProps = ComponentProps<typeof DropdownMenu.Group>
/** The caption over a group. */
export type DropdownMenuLabelProps = ComponentProps<typeof DropdownMenu.Label>
/** One row. `disabled`: it can never be pressed here and the arrows skip it. A row that is only blocked for now takes `aria-disabled` and an
 *  `onSelect` that prevents the default instead: it is greyed the same way, keeps the focus, and the reason written under its label is read. */
export type DropdownMenuItemProps = ComponentProps<typeof DropdownMenu.Item> & {
  /** destructive: what cannot be taken back. It stands last, after a separator. */
  kind?: 'plain' | 'destructive'
}
/** A row that is ticked or not. Its mark is a DropdownMenuItemIndicator inside it. */
export type DropdownMenuCheckboxItemProps = ComponentProps<typeof DropdownMenu.CheckboxItem>
/** Rows of which one is chosen. */
export type DropdownMenuRadioGroupProps = ComponentProps<typeof DropdownMenu.RadioGroup>
/** One row of a radio group. Its mark is a DropdownMenuItemIndicator inside it. */
export type DropdownMenuRadioItemProps = ComponentProps<typeof DropdownMenu.RadioItem>
/** The place of the mark of a ticked or chosen row. It draws its children only while the row is ticked or chosen. */
export type DropdownMenuItemIndicatorProps = ComponentProps<typeof DropdownMenu.ItemIndicator>
/** A line between groups. */
export type DropdownMenuSeparatorProps = ComponentProps<typeof DropdownMenu.Separator>
/** Holds whether a second panel is open, and draws nothing. */
export type DropdownMenuSubProps = ComponentProps<typeof DropdownMenu.Sub>
/** The row that opens the second panel: on Right, on Enter and when the pointer rests on it. */
export type DropdownMenuSubTriggerProps = ComponentProps<typeof DropdownMenu.SubTrigger>
/** The second panel. Left closes it. */
export type DropdownMenuSubContentProps = ComponentProps<typeof DropdownMenu.SubContent>
