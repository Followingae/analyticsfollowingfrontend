import type { ComponentProps } from 'react'

/** One value or a range: value and defaultValue are lists, one number per thumb. */
export interface SliderProps extends Omit<ComponentProps<'span'>, 'defaultValue' | 'dir'> {
  value?: number[]
  defaultValue?: number[]
  /** While it moves. */
  onValueChange?: (value: number[]) => void
  /** On release, and after a key. What is costly listens here. */
  onValueCommit?: (value: number[]) => void
  min?: number
  max?: number
  step?: number
  /** How many steps two thumbs of a range keep between them. */
  minStepsBetweenThumbs?: number
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  inverted?: boolean
  disabled?: boolean
  name?: string
  form?: string
}
/** The whole line. SliderRange stands inside it. */
export type SliderTrackProps = ComponentProps<'span'>
/** The chosen part of the line. */
export type SliderRangeProps = ComponentProps<'span'>
/** One thumb per value, each with a name of its own (aria-label). */
export interface SliderThumbProps extends ComponentProps<'span'> { name?: string }
