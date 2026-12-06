'use client'

/**
 * One-key list actions: j / k move, o opens, d marks done when the record has it.
 * Ignored while typing in a field or when a dialog or sheet is open.
 */

import { useEffect, useState } from 'react'

export const LIST_KEYS_HINT = 'j / k to move, o to open'
export const LIST_KEYS_HINT_DONE = 'j / k to move, o to open, d for done'

function typing(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null
  if (!el) return false
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
}

export function useListKeys({ count, onOpen, onDone, enabled = true }: {
  count: number
  onOpen: (i: number) => void
  onDone?: (i: number) => void
  enabled?: boolean
}) {
  const [active, setActive] = useState(-1)

  useEffect(() => { setActive(a => (a >= count ? count - 1 : a)) }, [count])

  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return
      if (document.querySelector('[role="dialog"]')) return
      const k = e.key
      if (k === 'j' || k === 'k') {
        e.preventDefault()
        setActive(a => {
          const n = k === 'j' ? Math.min(count - 1, a + 1) : Math.max(0, a - 1)
          document.querySelector(`[data-list-key="${n}"]`)?.scrollIntoView({ block: 'nearest' })
          return n
        })
      } else if (k === 'o' && active >= 0 && active < count) {
        e.preventDefault()
        onOpen(active)
      } else if (k === 'd' && onDone && active >= 0 && active < count) {
        e.preventDefault()
        onDone(active)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled, count, active, onOpen, onDone])

  return { active, setActive }
}
