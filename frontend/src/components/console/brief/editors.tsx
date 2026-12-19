'use client'

/** The small controls a brief is answered with. Chips first, typing second. */
import * as React from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { AreaBrief, BriefDeliverable, BriefPlatform, BriefSplit } from '@/services/imdListsApi'
import { PLATFORM_FORMATS, PLATFORM_LABEL, PLATFORMS, briefDeliverables, legacyDeliverables } from '@/lib/areaBrief'

export interface EditProps { b: AreaBrief; set: (p: Partial<AreaBrief>) => void }

const num = (v: string) => (v ? Math.max(0, Number(v)) || undefined : undefined)

/** A choice, big enough for a thumb. */
export function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
            /* Not cn(): it reads a ds text size as a colour and drops it when a colour follows. */
            className={`inline-flex min-h-9 items-center rounded-ds-full border px-3.5 py-1.5 text-left text-ds-body-sm transition-colors ${
              on ? 'border-foreground bg-foreground text-background' : 'border-border bg-card hover:bg-accent'}`}>
      {children}
    </button>
  )
}

export function Pick<T extends string>({ value, options, onPick }: {
  value?: T; options: [T, string][]; onPick: (v: T | undefined) => void
}) {
  return (
    <div className="flex flex-wrap gap-ds-2">
      {options.map(([v, label]) => (
        <Choice key={v} on={value === v} onClick={() => onPick(value === v ? undefined : v)}>{label}</Choice>
      ))}
    </div>
  )
}

export function Words({ value, onChange, placeholder, rows = 3 }: {
  value?: string; onChange: (v: string | undefined) => void; placeholder?: string; rows?: number
}) {
  return <Textarea rows={rows} value={value ?? ''} placeholder={placeholder} aria-label={placeholder}
                   onChange={(e) => onChange(e.target.value || undefined)} />
}

export function Num({ label, value, onChange }: {
  label: string; value?: number; onChange: (v: number | undefined) => void
}) {
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-ds-1">
      <span className="text-ds-caption text-muted-foreground">{label}</span>
      <Input type="number" inputMode="numeric" min={0} value={value ?? ''} onChange={(e) => onChange(num(e.target.value))} />
    </label>
  )
}

/** Pick from the usual ones, or type your own. */
export function Tags({ value = [], usual, onChange, placeholder }: {
  value?: string[]; usual: string[]; onChange: (v: string[] | undefined) => void; placeholder: string
}) {
  const [typed, setTyped] = React.useState('')
  const has = (x: string) => value.some((v) => v.toLowerCase() === x.toLowerCase())
  const flip = (x: string) => {
    const next = has(x) ? value.filter((v) => v.toLowerCase() !== x.toLowerCase()) : [...value, x]
    onChange(next.length ? next : undefined)
  }
  const add = () => {
    const fresh = typed.split(',').map((x) => x.trim()).filter((x) => x && !has(x))
    if (fresh.length) onChange([...value, ...fresh])
    setTyped('')
  }
  const extra = value.filter((v) => !usual.some((u) => u.toLowerCase() === v.toLowerCase()))
  return (
    <div className="flex flex-col gap-ds-3">
      {usual.length + extra.length > 0 && (
        <div className="flex flex-wrap gap-ds-2">
          {[...usual, ...extra].map((x) => <Choice key={x} on={has(x)} onClick={() => flip(x)}>{x}</Choice>)}
        </div>
      )}
      <Input value={typed} placeholder={placeholder} onChange={(e) => setTyped(e.target.value)} onBlur={add}
             onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
    </div>
  )
}

export function Split({ value = [], onChange, usual }: {
  value?: BriefSplit[]; onChange: (v: BriefSplit[] | undefined) => void; usual: string[]
}) {
  const put = (next: BriefSplit[]) => onChange(next.length ? next : undefined)
  const left = usual.filter((u) => !value.some((v) => v.label.toLowerCase() === u.toLowerCase()))
  return (
    <div className="flex flex-col gap-ds-2">
      {value.map((s, i) => (
        <div key={i} className="flex items-center gap-ds-2">
          <Input value={s.label} aria-label="What" className="min-w-0 flex-1"
                 onChange={(e) => put(value.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
          <div className="relative w-20 shrink-0">
            <Input type="number" inputMode="numeric" min={0} max={100} value={s.pct ?? ''} aria-label={`Share for ${s.label}`}
                   className="pr-7" onChange={(e) => put(value.map((x, j) => (j === i ? { ...x, pct: num(e.target.value) } : x)))} />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ds-caption text-muted-foreground">%</span>
          </div>
          <Button type="button" size="icon" variant="ghost" aria-label={`Remove ${s.label}`}
                  onClick={() => put(value.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
        </div>
      ))}
      <div className="flex flex-wrap gap-ds-2">
        {left.map((u) => <Choice key={u} on={false} onClick={() => put([...value, { label: u }])}>{u}</Choice>)}
        <Choice on={false} onClick={() => put([...value, { label: '' }])}><Plus className="mr-1 h-3.5 w-3.5" />Another</Choice>
      </div>
    </div>
  )
}

export function Posts({ b, set }: EditProps) {
  const specs = briefDeliverables(b)
  const write = (next: BriefDeliverable[]) =>
    set({ deliverable_specs: next.length ? next : undefined, deliverables: next.length ? legacyDeliverables(next) : undefined })
  const change = (platform: BriefPlatform, format: string, by: number) => {
    const at = specs.find((s) => s.platform === platform && s.format === format)
    if (!at) { if (by > 0) write([...specs, { platform, format, quantity: 1 }]); return }
    const q = at.quantity + by
    write(q < 1 ? specs.filter((s) => s !== at) : specs.map((s) => (s === at ? { ...s, quantity: q } : s)))
  }
  return (
    <div className="grid gap-x-ds-5 gap-y-ds-2 sm:grid-cols-2">
      {PLATFORMS.flatMap((p) => PLATFORM_FORMATS[p].map((f) => {
        const q = specs.find((s) => s.platform === p && s.format === f)?.quantity || 0
        return (
          <div key={p + f} className="flex items-center justify-between gap-ds-2">
            <span className={`text-ds-body-sm ${q ? '' : 'text-muted-foreground'}`}>{PLATFORM_LABEL[p]} {f}</span>
            <span className="flex items-center gap-1">
              <Button type="button" size="icon" variant="outline" className="h-9 w-9 rounded-ds-full" disabled={!q}
                      aria-label={`One less ${PLATFORM_LABEL[p]} ${f}`} onClick={() => change(p, f, -1)}>-</Button>
              <span className="w-7 text-center text-ds-body-sm tabular-nums">{q}</span>
              <Button type="button" size="icon" variant="outline" className="h-9 w-9 rounded-ds-full"
                      aria-label={`One more ${PLATFORM_LABEL[p]} ${f}`} onClick={() => change(p, f, 1)}>+</Button>
            </span>
          </div>
        )
      }))}
    </div>
  )
}

export function Gifts({ b, set }: EditProps) {
  const items = b.barter_items || []
  const put = (next: typeof items) => set({ barter_items: next.length ? next : undefined })
  const shown = items.length ? items : [{ name: '' }]
  return (
    <div className="flex flex-col gap-ds-2">
      {shown.map((it, i) => (
        <div key={i} className="flex items-center gap-ds-2">
          <Input className="min-w-0 flex-1" placeholder="Voucher, dinner for two" value={it.name ?? ''} aria-label="What they get"
                 onChange={(e) => put(shown.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
          <Input className="w-28 shrink-0" type="number" inputMode="numeric" placeholder="Worth" value={it.value_aed ?? ''}
                 aria-label="What it is worth in dirhams"
                 onChange={(e) => put(shown.map((x, j) => (j === i ? { ...x, value_aed: num(e.target.value) } : x)))} />
          {items.length > 0 && (
            <Button type="button" size="icon" variant="ghost" aria-label="Remove"
                    onClick={() => put(items.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
          )}
        </div>
      ))}
      <div>
        <Choice on={false} onClick={() => put([...items, { name: '' }])}><Plus className="mr-1 h-3.5 w-3.5" />Add another</Choice>
      </div>
    </div>
  )
}

export function Dates({ b, set }: EditProps) {
  return (
    <div className="flex flex-col gap-ds-3">
      <div className="flex flex-wrap gap-ds-3">
        {(['live_from', 'live_to'] as const).map((f) => (
          <label key={f} className="flex min-w-0 flex-1 flex-col gap-ds-1">
            <span className="text-ds-caption text-muted-foreground">{f === 'live_from' ? 'First post' : 'Last post'}</span>
            <Input type="date" value={b[f] ?? ''} onChange={(e) => set({ [f]: e.target.value || undefined })} />
          </label>
        ))}
      </div>
      <label className="flex items-center gap-ds-2 text-ds-body-sm">
        <Checkbox checked={!!b.dates_firm}
                  onCheckedChange={(v: boolean | 'indeterminate') => set({ dates_firm: v === true || undefined })} />
        These dates cannot move
      </label>
    </div>
  )
}
