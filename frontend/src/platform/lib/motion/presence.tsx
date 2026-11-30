'use client'
import { AnimatePresence, LazyMotion, MotionConfig } from 'motion/react'
import * as m from 'motion/react-m'
import { useSyncExternalStore, type ReactNode } from 'react'
import { DUR, EASE, TRAVEL } from './tokens'

/* For what CSS cannot do: a thing that goes from lane to lane, a card that leaves a queue, a list that is put in another order. Everything else is CSS. */
export { m, AnimatePresence as Presence }

const CALM = '[data-surface][data-fp-motion="calm"]'
const calm = (): boolean => document.querySelector(CALM) !== null
/** The person's own switch is a mark on the surface; the system's is read by MotionConfig itself. */
const watch = (f: () => void): (() => void) => { const o = new MutationObserver(f); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-fp-motion'], subtree: true }); return () => o.disconnect() }
const load = () => import('./features').then((r) => r.domMax)

/** Around a board, a queue or a list that moves. Until its part has loaded, and under calm, things change place without travelling. */
export function Moving({ children }: { children: ReactNode }) {
  const still = useSyncExternalStore(watch, calm, () => true)
  return <LazyMotion features={load} strict><MotionConfig reducedMotion={still ? 'always' : 'user'} transition={{ duration: DUR.base, ease: EASE.standard }}>{children}</MotionConfig></LazyMotion>
}

const leave = { opacity: 0, scale: 0.98, transition: { duration: DUR.fast, ease: EASE.standard } } as const
const arrive = { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE.emphasis } } as const
/** A row that is put in or taken away. Spread on an m element inside Presence. */
export const ROW = { initial: { opacity: 0, y: TRAVEL.row }, animate: arrive, exit: leave } as const
/** The same for a tile or a card. */
export const TILE = { initial: { opacity: 0, y: TRAVEL.tile }, animate: arrive, exit: leave } as const
/** Travels to its new place and keeps its content still. */
export const PLACE = { layout: 'position', transition: { layout: { duration: DUR.base, ease: EASE.standard } } } as const
