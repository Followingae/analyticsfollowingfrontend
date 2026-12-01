import type { ComponentProps } from 'react'

/** A bar is named, by its own words or by an element that holds them. */
type Named = { 'aria-label': string; 'aria-labelledby'?: never } | { 'aria-labelledby': string; 'aria-label'?: never }
/** How far something is. This is the track; the fill is ProgressIndicator, its only child. */
export type ProgressProps = Omit<ComponentProps<'div'>, 'style' | 'aria-label' | 'aria-labelledby'> & Named & {
  /** How far, from 0 to max. null when nobody can count it: the bar then says that it runs and claims no share. */
  value: number | null
  /** The whole. 100 when it is not given. */
  max?: number
  /** What a screen reader says for the value, when a share alone would not do: "120 of 400". */
  getValueLabel?: (value: number, max: number) => string
}
/** The fill. It reads how far from the bar it stands in. */
export type ProgressIndicatorProps = Omit<ComponentProps<'div'>, 'style' | 'children'>
