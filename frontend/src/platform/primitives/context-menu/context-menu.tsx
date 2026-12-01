'use client'
import { ContextMenu as Radix } from 'radix-ui'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import { menuClass, menuItem } from '@/platform/primitives/dropdown-menu'
import type {
  ContextMenuCheckboxItemProps, ContextMenuContentProps, ContextMenuGroupProps, ContextMenuItemIndicatorProps, ContextMenuItemProps, ContextMenuLabelProps, ContextMenuProps,
  ContextMenuRadioGroupProps, ContextMenuRadioItemProps, ContextMenuSeparatorProps, ContextMenuSubContentProps, ContextMenuSubProps, ContextMenuSubTriggerProps, ContextMenuTriggerProps,
} from './context-menu.types'

/* The same menu as the one that opens from a button, opening at the pointer over the thing it belongs to. Its look is the dropdown menu's own.
   Composed as ContextMenu > ContextMenuTrigger (the row, tile or card) + ContextMenuContent > groups, labels, rows, separators. */
export function ContextMenu(props: ContextMenuProps) { return <Radix.Root {...props} /> }
export function ContextMenuTrigger(props: ContextMenuTriggerProps) { return <Radix.Trigger {...props} /> }
export function ContextMenuContent({ className, ...props }: ContextMenuContentProps) {
  return (
    <Radix.Portal container={usePortalTarget()}>
      <Radix.Content collisionPadding={8} {...props} data-fp-sheet="" className={cn(menuClass.panel, 'max-h-(--radix-context-menu-content-available-height)', className)} />
    </Radix.Portal>
  )
}
export function ContextMenuGroup(props: ContextMenuGroupProps) { return <Radix.Group {...props} /> }
export function ContextMenuLabel({ className, ...props }: ContextMenuLabelProps) { return <Radix.Label {...props} className={cn(menuClass.label, className)} /> }
export function ContextMenuItem({ className, kind, ...props }: ContextMenuItemProps) { return <Radix.Item {...props} className={cn(menuItem({ kind }), className)} /> }
export function ContextMenuCheckboxItem({ className, ...props }: ContextMenuCheckboxItemProps) { return <Radix.CheckboxItem {...props} className={cn(menuClass.choice, className)} /> }
export function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps) { return <Radix.RadioGroup {...props} /> }
export function ContextMenuRadioItem({ className, ...props }: ContextMenuRadioItemProps) { return <Radix.RadioItem {...props} className={cn(menuClass.choice, className)} /> }
export function ContextMenuItemIndicator({ className, ...props }: ContextMenuItemIndicatorProps) { return <Radix.ItemIndicator {...props} className={cn(menuClass.indicator, className)} /> }
export function ContextMenuSeparator({ className, ...props }: ContextMenuSeparatorProps) { return <Radix.Separator {...props} className={cn(menuClass.separator, className)} /> }
export function ContextMenuSub(props: ContextMenuSubProps) { return <Radix.Sub {...props} /> }
export function ContextMenuSubTrigger({ className, ...props }: ContextMenuSubTriggerProps) { return <Radix.SubTrigger {...props} className={cn(menuClass.opener, className)} /> }
export function ContextMenuSubContent({ className, ...props }: ContextMenuSubContentProps) {
  return (
    <Radix.Portal container={usePortalTarget()}>
      <Radix.SubContent sideOffset={4} collisionPadding={8} {...props} data-fp-sheet="" className={cn(menuClass.panel, 'max-h-(--radix-context-menu-content-available-height)', className)} />
    </Radix.Portal>
  )
}
