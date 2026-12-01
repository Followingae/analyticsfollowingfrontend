import type { ComponentProps } from 'react'
import type { ContextMenu } from 'radix-ui'

/** Holds whether it is open, and draws nothing. */
export type ContextMenuProps = ComponentProps<typeof ContextMenu.Root>
/** The area whose menu it is: a row, a tile, a card. It opens on a right click, on the menu key and on Shift+F10, at the pointer.
 *  A finger opens the row's own menu instead, so what it holds must be reachable there. `disabled` gives the browser's menu back. */
export type ContextMenuTriggerProps = ComponentProps<typeof ContextMenu.Trigger>
/** The panel, 220 to 280 wide. It mounts itself in the place of the scope it is opened in and keeps 8px from the edge of the window.
 *  Under 48rem it is a sheet at the bottom edge with rows of 48. */
export type ContextMenuContentProps = ComponentProps<typeof ContextMenu.Content>
/** Rows that belong together. Name it with a ContextMenuLabel inside. */
export type ContextMenuGroupProps = ComponentProps<typeof ContextMenu.Group>
/** The caption over a group, or the first line that says what the menu acts on. */
export type ContextMenuLabelProps = ComponentProps<typeof ContextMenu.Label>
/** One row. `disabled`: it can never be pressed here and the arrows skip it. A row that is only blocked for now takes `aria-disabled` and an
 *  `onSelect` that prevents the default instead: it is greyed the same way, keeps the focus, and the reason written under its label is read. */
export type ContextMenuItemProps = ComponentProps<typeof ContextMenu.Item> & {
  /** destructive: what cannot be taken back. It stands last, after a separator. */
  kind?: 'plain' | 'destructive'
}
/** A row that is ticked or not. Its mark is a ContextMenuItemIndicator inside it. */
export type ContextMenuCheckboxItemProps = ComponentProps<typeof ContextMenu.CheckboxItem>
/** Rows of which one is chosen. */
export type ContextMenuRadioGroupProps = ComponentProps<typeof ContextMenu.RadioGroup>
/** One row of a radio group. Its mark is a ContextMenuItemIndicator inside it. */
export type ContextMenuRadioItemProps = ComponentProps<typeof ContextMenu.RadioItem>
/** The place of the mark of a ticked or chosen row. It draws its children only while the row is ticked or chosen. */
export type ContextMenuItemIndicatorProps = ComponentProps<typeof ContextMenu.ItemIndicator>
/** A line between groups. */
export type ContextMenuSeparatorProps = ComponentProps<typeof ContextMenu.Separator>
/** Holds whether a second panel is open, and draws nothing. */
export type ContextMenuSubProps = ComponentProps<typeof ContextMenu.Sub>
/** The row that opens the second panel: on Right, on Enter and when the pointer rests on it. */
export type ContextMenuSubTriggerProps = ComponentProps<typeof ContextMenu.SubTrigger>
/** The second panel. Left closes it. */
export type ContextMenuSubContentProps = ComponentProps<typeof ContextMenu.SubContent>
