import { rowWindow, type RowWindow } from '@/platform/lib/virtual'
import type { RowsSeen } from './row-window.types'

/** Before anything was measured: the list starts at the edge and nothing of it is known to be seen. */
export const UNSEEN: RowsSeen = { top: 0, view: 0 }
/** What a list sees of itself. listTop: where its box starts in the window. scroller: the inner edge and height of the box it scrolls in, null when that is the page. page: the height of the window. */
export function seenOf(listTop: number, scroller: { top: number; height: number } | null, page: number): RowsSeen {
  return scroller === null ? { top: -listTop, view: page } : { top: scroller.top - listTop, view: scroller.height }
}
export const sameWindow = (a: RowWindow, b: RowWindow): boolean => a.start === b.start && a.end === b.end && a.before === b.before && a.after === b.after
/** Keeps what was seen while the rows drawn stay the same, so a scroll inside the overscan draws nothing again. */
export function settle(was: RowsSeen, now: RowsSeen, count: number, height: number): RowsSeen {
  return sameWindow(rowWindow(was.top, was.view, count, height), rowWindow(now.top, now.view, count, height)) ? was : now
}
/** A height as the style sheet computed it, in pixels with its fraction. Anything that is no length is 0, and so is a row that cannot be drawn. */
export function pixels(computed: string): number {
  const n = Number.parseFloat(computed)
  return Number.isFinite(n) && n > 0 ? n : 0
}
