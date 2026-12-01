import type { RefObject } from 'react'
import type { RowWindow } from '@/platform/lib/virtual'

/** Which rows are drawn, and how high the two gaps around them are. The gaps are two empty leaves, one before the rows and one after. */
export type { RowWindow }
/** The box whose children are the gap, the rows and the gap, in that order and nothing else. It may stand anywhere inside its scroller. */
export type RowsRef = RefObject<HTMLElement | null>
/** One empty box with the height class of a row (h-row, h-row-2, h-row-s), out of sight and out of the flow. */
export type RowProbeRef = RefObject<HTMLElement | null>
/** What a list sees of itself. top: how far its own start is scrolled out, negative while it is still below the edge. view: the height it scrolls in. */
export interface RowsSeen { top: number; view: number }
