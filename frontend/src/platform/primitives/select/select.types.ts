import type { ComponentProps, ReactNode } from 'react'

/** Holds the value and whether the list is open. It draws nothing itself. */
export interface SelectProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  dir?: 'ltr' | 'rtl'
  name?: string
  autoComplete?: string
  disabled?: boolean
  required?: boolean
  form?: string
  children?: ReactNode
}
export interface SelectTriggerProps extends ComponentProps<'button'> {
  /** field: the skin of an input. inline: bare, for a cell of a table. Default field. */
  kind?: 'field' | 'inline'
  /** md is the height of a field, sm that of a field in a toolbar. Default md. */
  size?: 'md' | 'sm'
}
/** The chosen option as its item wrote it, or the placeholder while nothing is chosen. */
export interface SelectValueProps extends Omit<ComponentProps<'span'>, 'placeholder'> { placeholder?: ReactNode }
/** The place of the chevron at the end of the trigger. Its child is the glyph. */
export type SelectIconProps = ComponentProps<'span'>
/** The list. It opens inside the scope, under the trigger and at least as wide, and is a bottom sheet on a phone. Its children are items, groups and separators. */
export interface SelectContentProps extends ComponentProps<'div'> {
  /** popper: under or over the trigger. item-aligned: the chosen option over the trigger. Default popper. */
  position?: 'popper' | 'item-aligned'
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** Default 4. */
  sideOffset?: number
  align?: 'start' | 'center' | 'end'
  alignOffset?: number
  avoidCollisions?: boolean
  collisionPadding?: number
  /** preventDefault keeps the focus from going back to the trigger. */
  onCloseAutoFocus?: (event: Event) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: CustomEvent<{ originalEvent: PointerEvent }>) => void
}
/** One option, 36 pixels: an optional leading glyph or dot, SelectItemText, an optional caption, SelectItemIndicator at the end. */
export interface SelectItemProps extends ComponentProps<'div'> {
  value: string
  disabled?: boolean
  /** What typing a letter finds, where the words of the option are not plain text. */
  textValue?: string
}
/** The words of an option. They are what the trigger shows once it is chosen. */
export type SelectItemTextProps = ComponentProps<'span'>
/** Drawn in the chosen option only, at its end. Its child is the check. */
export type SelectItemIndicatorProps = ComponentProps<'span'>
export type SelectGroupProps = ComponentProps<'div'>
/** The heading of a group. */
export type SelectLabelProps = ComponentProps<'div'>
export type SelectSeparatorProps = ComponentProps<'div'>
