'use client'
import { useLayoutEffect, useMemo, useState } from 'react'
import { rowWindow, scrollerOf, type RowWindow } from '@/platform/lib/virtual'
import type { RowProbeRef, RowsRef } from './row-window.types'
import { pixels, seenOf, settle, UNSEEN } from './seen.pure'

/** The rows of one height that are drawn now, with eight more beyond each edge. It finds the box the list scrolls in (the page when there is none)
 *  and reads again when that scrolls or changes size. The answer always fits count and height as they are in this very draw. */
export function useRowWindow(rows: RowsRef, count: number, height: number): RowWindow {
  const [seen, setSeen] = useState(UNSEEN)
  useLayoutEffect(() => {
    const el = rows.current
    if (el === null) return
    const scroller = scrollerOf(el), heard: Element | Window = scroller ?? window
    const read = () => {
      const box = scroller?.getBoundingClientRect()
      const now = seenOf(el.getBoundingClientRect().top, scroller && box ? { top: box.top + scroller.clientTop, height: scroller.clientHeight } : null, window.innerHeight)
      setSeen((was) => settle(was, now, count, height))
    }
    read()
    heard.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    // What stands above the list may grow or go, and the box it scrolls in may change its size, without a scroll.
    const sizes = new ResizeObserver(read)
    sizes.observe(scroller ?? document.documentElement)
    sizes.observe(el)
    return () => { heard.removeEventListener('scroll', read); window.removeEventListener('resize', read); sizes.disconnect() }
  }, [rows, count, height])
  return useMemo(() => rowWindow(seen.top, seen.view, count, height), [seen, count, height])
}

/** The height of one row in pixels, with its fraction: density, touch and the person's own text size are in it. 0 until the probe is measured, so nothing is drawn at a guessed height. */
export function useRowHeight(probe: RowProbeRef): number {
  const [height, setHeight] = useState(0)
  useLayoutEffect(() => {
    const el = probe.current
    if (el === null) return
    // The computed height, not the drawn box: a dialog that still scales in would make every row a little shorter.
    const read = () => setHeight(pixels(getComputedStyle(el).height))
    read()
    const sizes = new ResizeObserver(read)
    sizes.observe(el)
    return () => sizes.disconnect()
  }, [probe])
  return height
}
