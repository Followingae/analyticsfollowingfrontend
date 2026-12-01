'use client'
import { DropdownMenu as Radix } from 'radix-ui'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import type {
  DropdownMenuCheckboxItemProps, DropdownMenuContentProps, DropdownMenuGroupProps, DropdownMenuItemIndicatorProps, DropdownMenuItemProps, DropdownMenuLabelProps, DropdownMenuProps,
  DropdownMenuRadioGroupProps, DropdownMenuRadioItemProps, DropdownMenuSeparatorProps, DropdownMenuSubContentProps, DropdownMenuSubProps, DropdownMenuSubTriggerProps, DropdownMenuTriggerProps,
} from './dropdown-menu.types'
import { menuClass, menuItem } from './menu-class'

/* A menu that opens from a button. Radix moves the focus with the arrows, Home and End, finds a row by its first letters, opens a second panel on Right
   and closes the top layer on Escape. Composed as DropdownMenu > DropdownMenuTrigger + DropdownMenuContent > groups, labels, rows, separators. */
export function DropdownMenu(props: DropdownMenuProps) { return <Radix.Root {...props} /> }
export function DropdownMenuTrigger(props: DropdownMenuTriggerProps) { return <Radix.Trigger {...props} /> }
export function DropdownMenuContent({ className, ...props }: DropdownMenuContentProps) {
  return (
    <Radix.Portal container={usePortalTarget()}>
      <Radix.Content sideOffset={6} collisionPadding={8} {...props} data-fp-sheet="" className={cn(menuClass.panel, 'max-h-(--radix-dropdown-menu-content-available-height)', className)} />
    </Radix.Portal>
  )
}
export function DropdownMenuGroup(props: DropdownMenuGroupProps) { return <Radix.Group {...props} /> }
export function DropdownMenuLabel({ className, ...props }: DropdownMenuLabelProps) { return <Radix.Label {...props} className={cn(menuClass.label, className)} /> }
export function DropdownMenuItem({ className, kind, ...props }: DropdownMenuItemProps) { return <Radix.Item {...props} className={cn(menuItem({ kind }), className)} /> }
export function DropdownMenuCheckboxItem({ className, ...props }: DropdownMenuCheckboxItemProps) { return <Radix.CheckboxItem {...props} className={cn(menuClass.choice, className)} /> }
export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps) { return <Radix.RadioGroup {...props} /> }
export function DropdownMenuRadioItem({ className, ...props }: DropdownMenuRadioItemProps) { return <Radix.RadioItem {...props} className={cn(menuClass.choice, className)} /> }
export function DropdownMenuItemIndicator({ className, ...props }: DropdownMenuItemIndicatorProps) { return <Radix.ItemIndicator {...props} className={cn(menuClass.indicator, className)} /> }
export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) { return <Radix.Separator {...props} className={cn(menuClass.separator, className)} /> }
export function DropdownMenuSub(props: DropdownMenuSubProps) { return <Radix.Sub {...props} /> }
export function DropdownMenuSubTrigger({ className, ...props }: DropdownMenuSubTriggerProps) { return <Radix.SubTrigger {...props} className={cn(menuClass.opener, className)} /> }
export function DropdownMenuSubContent({ className, ...props }: DropdownMenuSubContentProps) {
  return (
    <Radix.Portal container={usePortalTarget()}>
      <Radix.SubContent sideOffset={4} collisionPadding={8} {...props} data-fp-sheet="" className={cn(menuClass.panel, 'max-h-(--radix-dropdown-menu-content-available-height)', className)} />
    </Radix.Portal>
  )
}
