import type { ComponentProps } from 'react'

interface Track extends Omit<ComponentProps<'div'>, 'defaultValue' | 'dir'> {
  disabled?: boolean
  /** The group is one stop of the Tab key and the arrow keys move inside it. Default true. */
  rovingFocus?: boolean
  loop?: boolean
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  /** md is 32 pixels, sm 28. Default md. */
  size?: 'md' | 'sm'
}
/** One of the options is on, and the group is a radio group. A press on the chosen one answers an empty value: whoever owns the value keeps the old one. */
export interface ToggleGroupSingleProps extends Track {
  type: 'single'
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}
/** Each option is on or off by itself, and the group is a toolbar. */
export interface ToggleGroupMultipleProps extends Track {
  type: 'multiple'
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}
/** The track. The arrow keys move between the options and a press chooses. */
export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps
export interface ToggleGroupItemProps extends Omit<ComponentProps<'button'>, 'value'> {
  value: string
  /** text: a label, with or without a glyph. icon: a glyph alone in a square, with its name in aria-label. Default text. */
  kind?: 'text' | 'icon'
}
