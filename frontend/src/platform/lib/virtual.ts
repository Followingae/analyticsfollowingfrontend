/** Rows drawn beyond each edge of what is seen, so a fast scroll does not show a gap. */
export const OVERSCAN = 8
export interface RowWindow { /** First row drawn. */ start: number; /** One past the last row drawn. */ end: number; /** Height of the gap above and below, for two empty leaves. */ before: number; after: number }
/** Which rows of one height are drawn. top: how far the list's own start is scrolled out, negative while it is still below the fold. view: the height of the scroller. */
export function rowWindow(top: number, view: number, count: number, height: number, overscan: number = OVERSCAN): RowWindow {
  if (count <= 0 || height <= 0) return { start: 0, end: 0, before: 0, after: 0 }
  const first = Math.min(count - 1, Math.max(0, Math.floor(top / height))), last = Math.min(count, Math.max(first + 1, Math.ceil((top + Math.max(0, view)) / height)))
  const start = Math.max(0, first - overscan), end = Math.min(count, last + overscan)
  return { start, end, before: start * height, after: (count - end) * height }
}
/** The element a list scrolls in: its nearest scroller, or null when that is the page. */
export function scrollerOf(el: Element): Element | null {
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) if (/^(?:auto|scroll|overlay)$/.test(getComputedStyle(p).overflowY)) return p
  return null
}
