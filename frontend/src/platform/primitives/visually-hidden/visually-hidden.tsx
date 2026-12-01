import { VisuallyHidden as Radix } from 'radix-ui'
import type { VisuallyHiddenProps } from './visually-hidden.types'

/** Read, never seen: one pixel, clipped, out of the flow, so it takes no room and nothing can be pressed on it. */
export function VisuallyHidden(props: VisuallyHiddenProps) { return <Radix.Root {...props} /> }
