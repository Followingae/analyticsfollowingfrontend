'use client'
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { KeyRegistry, keyOf, type Binding, type Listed, type Press, type Scope } from './keys.pure'

const Keys = createContext<KeyRegistry | null>(null)
const FIELD = 'input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=range], [type=color], [type=file]), textarea, select, [contenteditable]:not([contenteditable=false]), [role=textbox]'
/** Pressing Enter or Space on one of these is the element's own business. A link opens with Enter, and Space on it is free for the peek. */
const PRESSED: Readonly<Record<string, string>> = { Enter: 'a[href], button, summary, [role=button], [role=link], [role^=menuitem], [role=option], [role=tab]', Space: 'button, summary, input, [role=button], [role=checkbox], [role=radio], [role=switch], [role^=menuitem], [role=option], [role=tab]' }
const at = (e: KeyboardEvent): Element | null => { const t = e.composedPath()[0]; return t instanceof Element ? t : null }
export const pressOf = (e: KeyboardEvent): Press => ({ key: e.key, code: e.code, ctrl: e.ctrlKey, shift: e.shiftKey, alt: e.altKey, meta: e.metaKey, repeat: e.repeat, typing: at(e)?.closest(FIELD) != null })

/** One listener for the page. singleKeys: the person's own switch for keys that are a letter or a sign by themselves. */
export function KeysProvider({ singleKeys, children }: { singleKeys: boolean; children: ReactNode }) {
  const [registry] = useState(() => new KeyRegistry()), on = useRef(singleKeys)
  useLayoutEffect(() => { on.current = singleKeys }, [singleKeys])
  useEffect(() => {
    const heard = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return
      const own = PRESSED[keyOf(e.key, e.code)], plain = !e.ctrlKey && !e.altKey && !e.metaKey
      if (own !== undefined && plain && at(e)?.closest(own)) return
      if (registry.press(pressOf(e), on.current, e.timeStamp)) e.preventDefault()
    }
    window.addEventListener('keydown', heard)
    return () => window.removeEventListener('keydown', heard)
  }, [registry])
  return <Keys.Provider value={registry}>{children}</Keys.Provider>
}
function useRegistry(): KeyRegistry { const r = useContext(Keys); if (r === null) throw new Error('A platform component was drawn outside FpRoot.'); return r }
/** Binds keys while the component stands. What they do is always the newest; they are bound again only when the keys themselves change. on: false unbinds. */
export function useKeys(scope: Scope, defs: readonly Binding[], on: boolean = true): void {
  const registry = useRegistry(), now = useRef(defs), shape = JSON.stringify(defs.map((d) => [d.keys, d.label]))
  useLayoutEffect(() => { now.current = defs })
  useLayoutEffect(() => (on ? registry.add(scope, (JSON.parse(shape) as [string, string][]).map(([keys, label], i) => ({ keys, label, run: () => now.current[i]?.run() }))) : undefined), [registry, scope, shape, on])
}
const NONE: readonly Listed[] = []
/** The keys that can be pressed now, for the list of keys. */
export function useKeyList(): readonly Listed[] { const r = useRegistry(); return useSyncExternalStore(r.subscribe, r.list, () => NONE) }
