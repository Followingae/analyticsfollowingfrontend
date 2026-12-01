'use client'
import { useSyncExternalStore } from 'react'

/* The person's own switch for less motion is a mark on the surface. CSS reads it by itself; this is for what CSS cannot reach:
   the motion library, and an engine that animates inside a shadow root. The system's setting is not read here. */
const CALM = '[data-surface][data-fp-motion="calm"]'
const calm = (): boolean => document.querySelector(CALM) !== null
const watch = (f: () => void): (() => void) => { const o = new MutationObserver(f); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-fp-motion'], subtree: true }); return () => o.disconnect() }

/** True while the person has switched motion off. True on the server and until the page is read, so nothing moves before it is known. */
export const useCalm = (): boolean => useSyncExternalStore(watch, calm, () => true)
