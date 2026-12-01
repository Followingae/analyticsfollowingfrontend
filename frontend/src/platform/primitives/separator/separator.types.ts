import type { ComponentProps } from 'react'

/** One hairline, across or down. */
export interface SeparatorProps extends Omit<ComponentProps<'div'>, 'children' | 'style'> {
  orientation?: 'horizontal' | 'vertical'
  /** True unless it is said otherwise: a line that only looks is not read. With false it is a separator and takes a name. */
  decorative?: boolean
}
