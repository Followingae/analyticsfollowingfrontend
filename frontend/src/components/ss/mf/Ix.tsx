'use client'

/**
 * The MetalForge interactions library (public/mfc/ix/interactions.js), as typed React
 * controls. Every CTA in the self-serve modules is one of these, wired to a real request.
 *
 * Shared look: ink #0d0f12 primary, white text. appearance="auto" follows the app theme (the
 * library reads the root's color-scheme, which next-themes sets, and re-renders on a switch);
 * every colour the controls use has a *-dark twin from the app's dark palette.
 */
import * as React from 'react'
import { MfElement } from './MfElement'

export const INK = '#0d0f12'
export const PAPER = '#f2f3ee'
/** The app's dark tokens (globals.css .dark) as hex, for attributes that cannot read CSS vars. */
const DARK = {
  'primary-dark': PAPER, 'on-primary-dark': INK, 'ink-dark': PAPER, 'ink2-dark': '#9c9f97', 'focus-dark': PAPER,
  'surface-dark': '#1c1c1c', 'fill-dark': '#262626', 'fill-hover-dark': '#2f2f2f', 'accent-dark': PAPER,
  'highlight-dark': '#2a2a2a', 'mark-dark': PAPER, 'track-dark': '#3a3a3a', 'indicator-dark': '#333333',
  'active-dark': PAPER, 'on-active-dark': INK, 'on-dark': PAPER, 'knob-dark': '#1c1c1c', 'check-dark': PAPER,
  'check-ink-dark': INK,
}
const BASE = { appearance: 'auto', primary: INK, 'on-primary': '#ffffff', ink: INK, focus: INK, ...DARK }

/* ── action-button ─────────────────────────────────────────────────────── */

export interface ActionButtonProps {
  label: string
  busyLabel?: string
  doneLabel?: string
  failLabel?: string
  retryLabel?: string
  icon?: 'save' | 'send' | 'check' | 'none'
  /** The real work. Throw (or reject) to show the failed state. */
  onAction: () => Promise<unknown> | unknown
  /** Seconds the done state stays before it resets; 0 keeps it. */
  resetAfter?: number
  size?: number
  tone?: 'ink' | 'lime' | 'light'
  className?: string
}

export function ActionButton({ label, busyLabel = 'Working', doneLabel = 'Done', failLabel = 'Try again',
  retryLabel = 'Retry', icon = 'none', onAction, resetAfter = 3, size, tone = 'ink', className }: ActionButtonProps) {
  const fn = React.useRef(onAction)
  fn.current = onAction
  const action = React.useCallback(async () => { await fn.current() }, [])
  const colours = tone === 'lime'
    ? { primary: '#d7f25c', 'on-primary': INK, 'primary-dark': '#d7f25c', 'on-primary-dark': INK }
    : tone === 'light'
      ? { primary: '#ffffff', 'on-primary': INK, 'primary-dark': '#2a2a2a', 'on-primary-dark': PAPER }
      : {}
  return (
    <MfElement tag="action-button" lib="ix" className={className}
      attrs={{ ...BASE, ...colours, label, 'busy-label': busyLabel, 'done-label': doneLabel, 'fail-label': failLabel,
               'retry-label': retryLabel, icon, 'reset-after': resetAfter, size }}
      props={{ action }} />
  )
}

/* ── status-pill ───────────────────────────────────────────────────────── */

export type PillState = 'idle' | 'busy' | 'done' | 'fail'

export function StatusPill({ state, total, left, idleLabel = 'Instagram connected', busyLabel = 'Reading {n} posts',
  busyOneLabel = 'Reading {n} post', doneLabel = 'Report ready', failLabel = 'Could not connect', onRetry }: {
  state: PillState; total?: number; left?: number; idleLabel?: string; busyLabel?: string; busyOneLabel?: string
  doneLabel?: string; failLabel?: string; onRetry?: () => void
}) {
  const el = React.useRef<any>(null)
  const [ready, setReady] = React.useState(false)
  const started = React.useRef(false)
  React.useEffect(() => {
    const p = el.current
    if (!ready || !p) return
    try {
      if (state === 'busy') {
        if (!started.current) { p.start?.(Math.max(1, total ?? 1)); started.current = true }
        if (left != null) p.remaining?.(Math.max(0, left))
      } else if (state === 'done') { p.done?.(); started.current = false }
      else if (state === 'fail') { p.fail?.(); started.current = false }
    } catch { /* imperative call on an element mid-transition */ }
  }, [ready, state, total, left])
  return (
    <MfElement ref={el} tag="status-pill" lib="ix" onReady={() => setReady(true)}
      on={onRetry ? { retry: () => onRetry() } : undefined}
      attrs={{ ...BASE, accent: INK, fill: '#f3f3f1', 'fill-hover': '#ecece8', 'idle-label': idleLabel, 'busy-label': busyLabel,
               'busy-one-label': busyOneLabel, 'done-label': doneLabel, 'fail-label': failLabel }} />
  )
}

/* ── segmented-control ─────────────────────────────────────────────────── */

/** Rough rendered width of a segmented control: about 7.5px a character plus each segment's padding. */
const segWidth = (o: string[]) => o.reduce((w, x) => w + x.length * 7.5 + 30, 8)
function useUnder480() {
  const [n, setN] = React.useState(false)
  React.useEffect(() => {
    const m = window.matchMedia('(max-width: 479px)'); const f = () => setN(m.matches); f()
    m.addEventListener('change', f); return () => m.removeEventListener('change', f)
  }, [])
  return n
}

export function Segmented({ options, value, onChange, className }: {
  options: string[]; value: string; onChange: (v: string) => void; className?: string
}) {
  const el = React.useRef<any>(null)
  const box = React.useRef<HTMLSpanElement>(null)
  const [room, setRoom] = React.useState<number>(9999)
  React.useEffect(() => {
    const b = box.current?.parentElement; if (!b) return
    const ro = new ResizeObserver(() => setRoom(b.clientWidth))
    ro.observe(b); setRoom(b.clientWidth)
    return () => ro.disconnect()
  }, [])
  const narrow = segWidth(options) > room
  React.useEffect(() => {
    const s = el.current
    if (s && s.value !== undefined && s.value !== value) { try { s.value = value } catch { /* not yet defined */ } }
  }, [value])
  /* When the row has no room for every option, the control becomes a compact select: never a scroll bar. */
  if (narrow) {
    return (
      <label className={'relative inline-flex h-10 min-w-[160px] max-w-full items-center rounded-full border border-[var(--line)] bg-[var(--bg)] ' + (className || '')}>
        <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Choose one"
          className="h-full w-full cursor-pointer appearance-none rounded-full bg-transparent pl-4 pr-9 text-[14px] font-semibold text-[var(--ink)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]">
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <svg aria-hidden="true" viewBox="0 0 16 16" className="pointer-events-none absolute right-3.5 size-3.5 text-[var(--mute)]"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span ref={box} hidden />
      </label>
    )
  }
  return (
    <><span ref={box} hidden />
    <MfElement ref={el} tag="segmented-control" lib="ix" className={className}
      attrs={{ ...BASE, options: options.join(', '), selected: value, indicator: '#ffffff', fill: '#f3f3f1' }}
      on={{ change: (d) => { const v = String(d?.value ?? '').trim(); if (v) onChange(v) } }} /></>
  )
}

const NO_OPTIONS: string[] = []

/* ── switch-row ────────────────────────────────────────────────────────── */

export function SwitchRow({ label, on, onChange, offLabel = 'Off', width }: {
  label: string; on: boolean; onChange: (on: boolean) => void; offLabel?: string; width?: number
}) {
  const el = React.useRef<any>(null)
  // Every render: a parent that refuses a change (a cancelled confirm) puts the switch back.
  React.useEffect(() => {
    const s = el.current
    if (s && typeof s.on === 'boolean' && s.on !== on) { try { s.on = on } catch { /* not yet defined */ } }
  })
  return (
    <MfElement ref={el} tag="switch-row" lib="ix"
      onReady={(e) => {
        // `on` is both a colour attribute and the state property; the colour goes on by hand,
        // and an empty option list makes it a plain switch.
        try { e.setAttribute('on', INK); (e as any).options = NO_OPTIONS; (e as any).on = on } catch { /* mid-transition */ }
        // A plain switch has nothing to count: hide the rolling 'n of m'.
        const root = (e as any).shadowRoot as ShadowRoot | null
        if (root && !root.querySelector('style[data-ss]')) { const st = document.createElement('style'); st.dataset.ss = '1'; st.textContent = '.swr>.tm{display:none!important}'; root.appendChild(st) }
      }}
      attrs={{ ...BASE, label, 'off-label': offLabel, 'of-label': '', checked: '', 'start-on': on, width, track: '#dad8d1' }}
      on={{ change: (d) => { if (typeof d?.on === 'boolean' && d.on !== on) onChange(d.on) } }} />
  )
}

/* ── copy-button ───────────────────────────────────────────────────────── */

export function CopyButton({ value, label = 'Copy', doneLabel = 'Copied', showValue = false, size }: {
  value: string; label?: string; doneLabel?: string; showValue?: boolean; size?: number
}) {
  return (
    <MfElement tag="copy-button" lib="ix"
      attrs={{ ...BASE, value, label, 'done-label': doneLabel, 'show-value': showValue ? 'true' : 'false', mono: 'false', size }} />
  )
}

/* ── toggle-action (save / shortlist) ──────────────────────────────────── */

export function ToggleSave({ saveLabel, savedLabel, count, on, onChange }: {
  saveLabel: string; savedLabel: string; count?: number; on?: boolean; onChange: (on: boolean) => void
}) {
  return (
    <MfElement tag="toggle-action" lib="ix"
      attrs={{ ...BASE, kind: 'save', 'save-label': saveLabel, 'saved-label': savedLabel, count: count ?? 0, 'start-on': !!on }}
      on={{ change: (d) => onChange(!!d?.on) }} />
  )
}

/* ── hold-to-confirm ───────────────────────────────────────────────────── */

export function HoldToConfirm({ label, hint = 'Hold to confirm', doneLabel = 'Done', undoLabel = 'Undo', onConfirm, onUndo,
  undoSeconds = 5, danger = false }: {
  label: string; hint?: string; doneLabel?: string; undoLabel?: string; onConfirm: () => void; onUndo?: () => void
  undoSeconds?: number; danger?: boolean
}) {
  // The element draws a trash can and a grey face; for send, accept and approve it is the primary
  // ink button instead, filling lime while held. Destructive holds keep the red original.
  const el = React.useRef<any>(null)
  React.useEffect(() => {
    if (danger) return
    let mo: MutationObserver | null = null
    const fix = () => {
      const root: ShadowRoot | null = el.current?.shadowRoot
      if (!root) return false
      if (!root.querySelector('style[data-ss-noicon]')) { const st = document.createElement('style'); st.setAttribute('data-ss-noicon', ''); st.textContent = 'svg{display:none!important} button.part.key:not(.dark):not(.done){background:#0d0f12!important;color:#fff!important} .fill{background:#d7f25c!important;color:#0d0f12!important}'; root.appendChild(st) }
      return true
    }
    const t = setInterval(() => { if (fix()) { clearInterval(t); mo = new MutationObserver(() => fix()); mo.observe(el.current.shadowRoot, { childList: true }) } }, 150)
    return () => { clearInterval(t); mo?.disconnect() }
  }, [danger])
  return (
    <MfElement ref={el} tag="hold-to-confirm" lib="ix"
      attrs={{ ...BASE, label, hint, 'done-label': doneLabel, 'undo-label': undoLabel, 'undo-seconds': onUndo ? undoSeconds : 0,
               danger: danger ? '#e5484d' : INK, 'danger-tint': danger ? '#fce9e8' : '#f3fad6' }}
      on={{ confirm: () => onConfirm(), ...(onUndo ? { undo: () => onUndo() } : {}) }} />
  )
}

/* ── progress-button (downloads) ───────────────────────────────────────── */

export function ProgressButton({ label, detail, openLabel = 'Open', failLabel = 'Try again', task, onOpen, width }: {
  label: string; detail?: string; openLabel?: string; failLabel?: string
  /** Real work; call `progress(0..1)` as it goes. Throw to fail. */
  task: (progress: (p: number) => void) => Promise<unknown>
  onOpen?: () => void; width?: number
}) {
  const fn = React.useRef(task)
  fn.current = task
  const wrapped = React.useCallback(async (p: (n: number) => void) => { await fn.current(p) }, [])
  return (
    <MfElement tag="progress-button" lib="ix"
      attrs={{ ...BASE, label, detail, 'open-label': openLabel, 'fail-label': failLabel, accent: INK, width }}
      props={{ task: wrapped }} on={onOpen ? { open: () => onOpen() } : undefined} />
  )
}

/* ── select-menu ───────────────────────────────────────────────────────── */

export function SelectMenu({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void
}) {
  // `options` and `value` are properties on this element (React 19 sets properties when the
  // element has them), so they are set here, once each, when they change.
  const el = React.useRef<any>(null)
  const [ready, setReady] = React.useState(false)
  const key = options.join('|')
  React.useEffect(() => {
    if (!ready || !el.current) return
    try { el.current.options = options; el.current.value = value } catch { /* mid-transition */ }
  }, [ready, key]) // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (ready && el.current && el.current.value !== value) { try { el.current.value = value } catch { /* mid-transition */ } }
  }, [ready, value])
  return (
    <MfElement ref={el} tag="select-menu" lib="ix" onReady={() => setReady(true)}
      attrs={{ ...BASE, label, selected: value, highlight: '#f3f3f1', mark: INK }}
      on={{ change: (d) => { const v = String(d?.value ?? ''); if (v && v !== value) onChange(v) } }} />
  )
}

/* ── quantity-stepper (top-up packs) ───────────────────────────────────── */

export function QuantityStepper({ price, addLabel, checkoutLabel, doneLabel, max = 10, onCheckout }: {
  price: number; addLabel: string; checkoutLabel: string; doneLabel: string; max?: number
  onCheckout: (quantity: number) => Promise<unknown> | unknown
}) {
  const fn = React.useRef(onCheckout)
  fn.current = onCheckout
  const checkout = React.useCallback(async (q: number) => { await fn.current(q) }, [])
  return (
    <MfElement tag="quantity-stepper" lib="ix"
      attrs={{ ...BASE, price: Math.min(price, 1000), currency: '', 'show-price': 'false', max, 'add-label': addLabel, 'checkout-label': checkoutLabel,
               'done-label': doneLabel, success: INK }}
      props={{ checkout }} />
  )
}

/* ── invite-field ──────────────────────────────────────────────────────── */

export function InviteField({ label, placeholder, sendLabel = 'Invite', sentLabel = 'Invited', members, onInvite }: {
  label: string; placeholder: string; sendLabel?: string; sentLabel?: string; members?: string
  onInvite: (value: string) => Promise<unknown> | unknown
}) {
  const fn = React.useRef(onInvite)
  fn.current = onInvite
  const invite = React.useCallback(async (v: unknown) => {
    const s = typeof v === 'string' ? v : String((v as any)?.value ?? (v as any)?.email ?? '')
    await fn.current(s)
  }, [])
  return (
    <MfElement tag="invite-field" lib="ix"
      attrs={{ ...BASE, label, placeholder, 'send-label': sendLabel, 'sent-label': sentLabel, members: members || '', accent: INK }}
      props={{ invite }} />
  )
}

/* ── toast-message ─────────────────────────────────────────────────────── */

/** Mount once per page (the module shell does); show it with ssToast() from ./toast. */
export function Toast({ seconds = 3.4 }: { seconds?: number }) {
  const el = React.useRef<any>(null)
  React.useEffect(() => {
    const fn = (e: Event) => { try { el.current?.show?.(String((e as CustomEvent).detail || ''), { undo: false }) } catch { /* not ready */ } }
    window.addEventListener('ss-toast', fn)
    return () => window.removeEventListener('ss-toast', fn)
  }, [])
  return (
    <MfElement ref={el} tag="toast-message" lib="ix" className="ss-toast"
      attrs={{ ...BASE, position: 'top', seconds, 'show-undo': 'false', message: ' ' }} />
  )
}

/* ── tab-bar ───────────────────────────────────────────────────────────── */

export function TabBar({ tabs, value, onChange }: { tabs: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <MfElement tag="tab-bar" lib="ix"
      attrs={{ ...BASE, tabs: tabs.join(', '), selected: value, 'badge-tab': '', badge: 0, active: INK, 'on-active': '#ffffff' }}
      on={{ change: (d) => { const v = String(d?.value ?? ''); if (v) onChange(v) } }} />
  )
}

/* ── popover-menu (exports) ────────────────────────────────────────────── */

export function PopoverMenu({ title, items, onSelect, align = 'end' }: { title: string; items: string[]; onSelect: (v: string) => void; align?: 'end' | 'start' }) {
  return (
    <MfElement tag="popover-menu" lib="ix"
      attrs={{ ...BASE, title, items: items.join(', '), 'danger-label': '', align, highlight: '#f3f3f1' }}
      on={{ select: (d) => { const v = String(d?.value ?? d?.item ?? d?.label ?? '').trim(); if (v) onSelect(v) } }} />
  )
}

/* ── accordion-list ────────────────────────────────────────────────────── */

/** Rows of a title that grows into its line, fed through setItems. `onToggle` reports the opened row. */
export function Accordion({ items, open = 0, onToggle, width = 520 }: {
  items: { q: string; a: string }[]; open?: number; onToggle?: (i: number) => void; width?: number
}) {
  const el = React.useRef<any>(null)
  const list = React.useMemo(() => items.map((x) => ({ title: x.q, body: x.a })), [items])
  const key = list.map((x) => x.title).join('|')
  React.useEffect(() => { try { if (el.current) el.current.items = list } catch { /* not yet defined */ } }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <MfElement ref={el} tag="accordion-list" lib="ix"
      onReady={(e) => { try { (e as any).items = list } catch { /* mid-upgrade */ } }}
      attrs={{ ...BASE, 'start-open': open + 1, multiple: false, width, 'open-fill': '#f3f3f1', fill: '#f7f7f5',
        'fill-hover': '#efefec', ink2: '#4a4f57', surface: '#ffffff', tray: false, shadow: 0 }}
      on={{ toggle: (d) => { if (d?.open) onToggle?.(Number(d.index)) } }} />
  )
}
