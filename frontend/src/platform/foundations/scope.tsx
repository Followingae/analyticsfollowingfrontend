'use client'
import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { FONTS } from './fonts'
import './scope.css'

export type Surface = 'console' | 'review' | 'brief'
export interface Look { density?: 'comfortable' | 'compact'; calm?: boolean; /** The Kit only. */ theme?: 'light' | 'dark' }
const Target = createContext<HTMLElement | null>(null), At = createContext<Surface>('console')
/** Where every overlay mounts. undefined is <body>, which is right only for the console. */
export const usePortalTarget = (): HTMLElement | undefined => useContext(Target) ?? undefined
/** Who reads this: anything but 'console' is a client. StatusChip, NextActionButton, Timeline and Money ask it, and nothing else does. */
export const useSurface = (): Surface => useContext(At)
const marks = (surface: Surface, look: Look): Record<string, string | undefined> => ({
  'data-surface': surface, 'data-fp-density': look.density === 'compact' ? 'compact' : undefined, 'data-fp-motion': look.calm ? 'calm' : undefined, 'data-fp-theme': look.theme,
})
/** The console owns the whole page: the marks are on <html> too, so portals, the scrollbar and the ground are inside the scope.
 *  They are taken away on leaving, so a brand page or one of today's screens finds nothing left behind. */
export function ConsoleScope({ look = {}, children }: { look?: Look; children: ReactNode }) {
  const { density, calm, theme } = look
  useLayoutEffect(() => {
    const el = document.documentElement, set = Object.entries(marks('console', { density, calm, theme })).filter((e): e is [string, string] => e[1] !== undefined), fonts = FONTS.split(' ').filter(Boolean)
    for (const [k, v] of set) el.setAttribute(k, v)
    el.classList.add(...fonts)
    return () => { for (const [k] of set) el.removeAttribute(k); el.classList.remove(...fonts) }
  }, [density, calm, theme])
  return <At.Provider value="console"><div {...marks('console', look)} className={`${FONTS} min-h-dvh bg-paper`}>{children}</div></At.Provider>
}
/** A brand area lives inside today's brand shell, so the marks may only be on elements. Overlays get their own root at the end of <body>, without a z-index.
 *  className: the place today's element had in its own grid, for a slot and nothing else. */
export function IslandScope({ surface, look = {}, className = '', children }: { surface: Exclude<Surface, 'console'>; look?: Look; className?: string; children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null), [body, setBody] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => setBody(document.body), [])
  return (
    <At.Provider value={surface}><Target.Provider value={target}>
      <div {...marks(surface, look)} className={`${FONTS} ${className}`.trim()}>{children}</div>
      {body ? createPortal(<div ref={setTarget} {...marks(surface, look)} data-fp-portal="" className={FONTS} />, body) : null}
    </Target.Provider></At.Provider>
  )
}
