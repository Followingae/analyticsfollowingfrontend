import { Slot as Radix } from 'radix-ui'
import type { SlotProps } from './slot.types'

/** Hands everything it is given to its one child: props are merged, handlers run child first, classes are joined, the ref reaches the child's element.
 *  For the parts of core that give a control its id, its name and its description without drawing a wrapper around it. */
export function Slot(props: SlotProps) { return <Radix.Root {...props} /> }
