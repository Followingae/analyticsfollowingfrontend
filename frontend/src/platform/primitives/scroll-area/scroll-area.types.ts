import type { ComponentProps } from 'react'

/** A box that scrolls is reached with the keyboard, so it is named: by its own words or by an element that holds them. */
type Named = { 'aria-label': string; 'aria-labelledby'?: never } | { 'aria-labelledby': string; 'aria-label'?: never }
/** A box that scrolls by itself, with bars drawn in the platform's colours over the content. Its size comes from its class. */
export interface ScrollAreaProps extends Omit<ComponentProps<'div'>, 'style' | 'dir'> {
  /** When the bars are seen. hover (the default): while the pointer is over the box or it scrolls. scroll: only while it scrolls. auto: whenever there is more than fits. always: always. */
  type?: 'hover' | 'scroll' | 'auto' | 'always'
  /** How long a bar stays after the pointer left or the scrolling stopped, in milliseconds. */
  scrollHideDelay?: number
}
/** What scrolls. A named group with a tab stop, so the arrow and page keys move it without a mouse. */
export type ScrollAreaViewportProps = Omit<ComponentProps<'div'>, 'style' | 'role' | 'tabIndex' | 'aria-label' | 'aria-labelledby'> & Named
/** One bar with its thumb. Down the end edge unless it is said otherwise. */
export interface ScrollAreaBarProps extends Omit<ComponentProps<'div'>, 'style' | 'children'> {
  orientation?: 'vertical' | 'horizontal'
  /** Keeps the bar in the page while it is not seen, for an animation of its own. */
  forceMount?: true
}
/** The square where two bars meet. Needed only where both are drawn. */
export type ScrollAreaCornerProps = Omit<ComponentProps<'div'>, 'style' | 'children'>
