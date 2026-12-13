'use client'

/**
 * One React wrapper for every MetalForge custom element.
 *
 * Attributes go on as kebab-case strings (the library reads them that way). Functions the
 * element calls back into (an action-button's `action`, a progress-button's `task`) are
 * set as properties once the element is defined. Events are attached with
 * addEventListener so the newest handler always runs; nothing here uses `demo`.
 */
import * as React from 'react'
import { loadMf, type MfKey } from './loader'

export type MfAttrs = Record<string, string | number | boolean | null | undefined>
export type MfHandlers = Record<string, (detail: any, ev: CustomEvent) => void>

export interface MfElementProps {
  tag: string
  lib: MfKey
  attrs?: MfAttrs
  on?: MfHandlers
  props?: Record<string, unknown>
  className?: string
  style?: React.CSSProperties
  children?: React.ReactNode
  /** Called with the element once its class is defined (for imperative APIs). */
  onReady?: (el: HTMLElement) => void
}

function toAttrs(attrs: MfAttrs | undefined): Record<string, string> {
  const out: Record<string, string> = {}
  if (!attrs) return out
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue
    out[k] = v === true ? 'true' : String(v)
  }
  return out
}

export const MfElement = React.forwardRef<HTMLElement, MfElementProps>(function MfElement(
  { tag, lib, attrs, on, props, className, style, children, onReady }, forwarded,
) {
  const ref = React.useRef<HTMLElement | null>(null)
  const [ready, setReady] = React.useState(false)
  const handlers = React.useRef<MfHandlers | undefined>(on)
  handlers.current = on
  const readyCb = React.useRef(onReady)
  readyCb.current = onReady

  React.useImperativeHandle(forwarded, () => ref.current as HTMLElement)

  // Follow the app's theme (the html .dark class), not the operating system's.
  const [mode, setMode] = React.useState<'light' | 'dark'>('light')
  React.useEffect(() => {
    const root = document.documentElement
    const read = () => setMode(root.classList.contains('dark') ? 'dark' : 'light')
    read()
    const mo = new MutationObserver(read)
    mo.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])

  React.useEffect(() => {
    let dead = false
    loadMf(lib)
      .then(() => customElements.whenDefined(tag))
      .then(() => { if (!dead) setReady(true) })
      .catch(() => { /* the element stays as its fallback children */ })
    return () => { dead = true }
  }, [lib, tag])

  // Function properties: set on every render so a closure is never stale.
  React.useEffect(() => {
    const el = ref.current as any
    if (!el || !props) return
    for (const [k, v] of Object.entries(props)) {
      try { el[k] = v } catch { /* a read-only prop is ignored */ }
    }
  })

  React.useEffect(() => {
    if (ready && ref.current) readyCb.current?.(ref.current)
  }, [ready])

  const eventKey = Object.keys(on || {}).sort().join(',')
  React.useEffect(() => {
    const el = ref.current
    if (!el || !eventKey) return
    const names = eventKey.split(',')
    const fns = names.map((name) => {
      const fn = (ev: Event) => {
        const h = handlers.current?.[name]
        if (h) h((ev as CustomEvent).detail, ev as CustomEvent)
      }
      el.addEventListener(name, fn)
      return [name, fn] as const
    })
    return () => { fns.forEach(([n, f]) => el.removeEventListener(n, f)) }
  }, [eventKey])

  return React.createElement(
    tag,
    { ref, class: className, style: lib === "ix" ? { flexShrink: 0, whiteSpace: "nowrap", ...style } : style, ...toAttrs(attrs), appearance: mode, suppressHydrationWarning: true },
    children,
  )
})
