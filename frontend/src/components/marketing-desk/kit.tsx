'use client'

/** The few pieces every Marketing tab shares: reading data, saying what went wrong, dates, the live email. */

import * as React from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Check, Content } from '@/services/marketingApi'

export type Tab = 'today' | 'upcoming' | 'people' | 'email' | 'offers' | 'brand' | 'funnels' | 'results'
export type Go = (tab: Tab, extra?: { email?: string; offer?: string }) => void

export function useLoad<T>(fn: () => Promise<T>, deps: React.DependencyList = []) {
  const [data, setData] = React.useState<T | null>(null)
  const [failed, setFailed] = React.useState(false)
  const turn = React.useRef(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = React.useCallback(async () => {
    const mine = ++turn.current
    setFailed(false)
    try { const d = await fn(); if (mine === turn.current) setData(d) } catch { if (mine === turn.current) setFailed(true) }
  }, deps)
  React.useEffect(() => { void reload() }, [reload])
  return { data, setData, failed, reload }
}

/** Run one action, show that it is running, and say plainly if it failed. */
export function useAct() {
  const [busy, setBusy] = React.useState<string | null>(null)
  const act = React.useCallback(async <T,>(key: string, fn: () => Promise<T>, done?: string): Promise<T | undefined> => {
    setBusy(key)
    try { const r = await fn(); if (done) toast.success(done); return r }
    catch (e) { toast.error(e instanceof Error ? e.message : 'That did not work. Try again.') }
    finally { setBusy(null) }
  }, [])
  return { busy, act }
}

export function Act({ busy, children, ...p }: React.ComponentProps<typeof Button> & { busy?: boolean }) {
  return <Button {...p} disabled={busy || p.disabled}>{busy && <Loader2 className="size-4 animate-spin" />}{children}</Button>
}

const TZ = 'Asia/Dubai'
export const day = (v: string) => new Date(v).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', timeZone: TZ })
export const time = (v: string) => new Date(v).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TZ })
/** For a datetime-local box, always in Dubai time. */
export const toBox = (v: string | null) => v ? new Date(new Date(v).getTime() + 4 * 3600e3).toISOString().slice(0, 16) : ''
export const fromBox = (v: string) => v ? `${v}:00+04:00` : null
export const n = (v: number | null | undefined) => (v ?? 0).toLocaleString('en')
export const many = (v: number, one: string, more: string) => `${n(v)} ${v === 1 ? one : more}`
export const sky = (img: string) => img.startsWith('http') ? img : img ? `https://cdn.following.ae/marketing/photos/${img}-w.jpg` : ''

export function Chip({ children, tone = 'plain' }: { children: React.ReactNode; tone?: 'plain' | 'good' | 'warn' }) {
  return <span className={cn('inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-medium',
    tone === 'good' ? 'bg-[#e3f2dc] text-[#1d3e1f] dark:bg-[#1d3e1f] dark:text-[#d9f0cf]' : tone === 'warn' ? 'bg-[#fbeed3] text-[#6b4a06] dark:bg-[#4a3508] dark:text-[#fbe6bb]' : 'bg-muted text-foreground')}>{children}</span>
}

export function Checks({ rows }: { rows: Check[] }) {
  return (
    <ul className="grid gap-2">
      {rows.map((c) => (
        <li key={c.text} className="flex items-start gap-2.5 text-sm">
          <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', c.ok ? 'bg-[#4c9a3f]' : 'bg-[#d08a14]')} aria-hidden />
          <span className={c.ok ? 'text-muted-foreground' : 'font-medium'}>{c.text}</span>
        </li>
      ))}
    </ul>
  )
}

const setPath = (c: Content, path: string, v: string): Content => {
  // "headline", "cards.0.1" and "charts.1.title" all point at one piece of text.
  const put = (o: unknown, keys: string[]): unknown => {
    if (!keys.length) return v
    const [k, ...rest] = keys
    if (Array.isArray(o)) return o.map((x, i) => i === Number(k) ? put(x, rest) : x)
    return { ...(o as object), [k]: put((o as Record<string, unknown>)[k], rest) }
  }
  return put(c, path.split('.')) as Content
}

/** The email one industry reads: the general one with that industry's own words and pictures on top. */
export const forIndustry = (c: Content, seg: string): Content => seg && c.by?.[seg] ? { ...c, ...c.by[seg] } : c
const OWN: (keyof Content)[] = ['img', 'headline', 'intro', 'points', 'tiles', 'cards', 'cards_title', 'charts', 'shot', 'text', 'subjects', 'preview', 'note']
/** Save a change where it was made: in the industry's version when one is open, otherwise in the general email. */
export const changeIn = (c: Content, seg: string, x: Partial<Content>): Content => {
  if (!seg || !c.by?.[seg]) return { ...c, ...x }
  const was = forIndustry(c, seg), own: Partial<Content> = {}, all: Partial<Content> = {}
  for (const k of Object.keys(x) as (keyof Content)[]) if (k !== 'by' && x[k] !== was[k]) Object.assign(OWN.includes(k) ? own : all, { [k]: x[k] })
  return { ...c, ...all, by: { ...c.by, [seg]: { ...c.by[seg], ...own } } }
}

/**
 * The email exactly as it will be sent, drawn by the server. With `onWords`, its words can be
 * clicked and typed over in place; the change comes back when the person leaves the word.
 */
export function EmailFrame({ html, width = 600, scale = 1, content, onWords, title, brand = '' }: {
  html: string; width?: number; scale?: number; content?: Content; onWords?: (c: Content) => void; title: string; brand?: string
}) {
  const ref = React.useRef<HTMLIFrameElement>(null)
  const [h, setH] = React.useState(700)
  const now = React.useRef({ content, onWords, brand })
  React.useEffect(() => { now.current = { content, onWords, brand } })

  const ready = () => {
    const doc = ref.current?.contentDocument
    if (!doc) return
    const fit = () => setH(Math.max(200, doc.documentElement.scrollHeight))
    fit()
    doc.querySelectorAll('img').forEach((i) => i.addEventListener('load', fit))
    doc.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()))
    void doc.fonts?.ready.then(fit)
    if (!now.current.onWords) return
    doc.querySelectorAll<HTMLElement>('[data-f]').forEach((el) => {
      el.contentEditable = 'true'
      el.setAttribute('role', 'textbox')
      const was = el.innerText
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && el.dataset.f !== 'text') { e.preventDefault(); el.blur() } })
      el.addEventListener('paste', (e) => { e.preventDefault(); doc.execCommand('insertText', false, e.clipboardData?.getData('text/plain') ?? '') })
      el.addEventListener('blur', () => {
        const { content: c, onWords: cb, brand: b } = now.current
        if (!c || !cb || el.innerText === was) return
        // The reader's brand stays a blank to fill, even though the preview shows a real name.
        const words = b ? el.innerText.split(b).join('{brand}') : el.innerText
        cb(setPath(c, el.dataset.f!, words.trim()))
      })
    })
  }
  return (
    <div style={{ width: width * scale, height: h * scale }} className="mx-auto overflow-hidden">
      <iframe ref={ref} title={title} srcDoc={html} onLoad={ready} sandbox="allow-same-origin" scrolling="no"
        style={{ width, height: h, transform: scale === 1 ? undefined : `scale(${scale})`, transformOrigin: '0 0' }} className="block border-0" />
    </div>
  )
}

/** Width of the box an email preview has to fit in. */
export function useFit(want: number) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [w, setW] = React.useState(want)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return { ref, scale: Math.min(1, w / want) }
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="grid gap-1.5 text-sm font-medium">{label}{children}{hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}</label>
}
export const SELECT = 'h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function IconBtn({ label, children, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" aria-label={label} {...p} className="grid size-9 place-items-center rounded-lg hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30 [&_svg]:size-4">{children}</button>
}
