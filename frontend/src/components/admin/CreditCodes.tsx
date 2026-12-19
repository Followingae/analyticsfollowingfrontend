'use client'

/** Codes the founder hands out: a number of free credits, once per client. */
import * as React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Copy, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Empty, StatusChip } from '@/components/console/primitives'
import { clientAccessApi as api, type CreditCode } from '@/services/clientAccessApi'

const EMPTY = { code: '', credits: '150', max_clients: '1', ends_on: '', reason: '' }

export function CreditCodes() {
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['credit-codes'], queryFn: api.codes })
  const [f, setF] = React.useState(EMPTY)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [err, setErr] = React.useState<string | null>(null)
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = k === 'code' ? e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24)
      : k === 'credits' || k === 'max_clients' ? e.target.value.replace(/\D/g, '').slice(0, 5) : e.target.value
    setF((x) => ({ ...x, [k]: v })); setErr(null)
  }
  const run = async (key: string, go: () => Promise<CreditCode[]>, after?: () => void) => {
    setBusy(key); setErr(null)
    try { qc.setQueryData(['credit-codes'], await go()); after?.() } catch (e) { setErr(e instanceof Error ? e.message : 'That did not save') } finally { setBusy(null) }
  }
  const ok = f.code.length >= 6 && Number(f.credits) > 0 && Number(f.max_clients) > 0 && f.reason.trim().length > 2
  const field = (k: keyof typeof EMPTY, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <label className="grid gap-1.5 text-sm font-medium">{label}<Input value={f[k]} onChange={set(k)} {...props} /></label>
  )
  return (
    <div className="space-y-ds-4">
      <form className="grid items-end gap-3 rounded-2xl border bg-card p-5 sm:grid-cols-2 lg:grid-cols-[1.2fr_.6fr_.7fr_.9fr_1.4fr_auto]"
        onSubmit={(e) => { e.preventDefault(); if (ok) void run('add', () => api.addCode({ code: f.code, credits: Number(f.credits), max_clients: Number(f.max_clients), ends_on: f.ends_on || null, reason: f.reason.trim() }), () => setF(EMPTY)) }}>
        {field('code', 'Code', { placeholder: 'WELCOME150' })}
        {field('credits', 'Credits', { inputMode: 'numeric' })}
        {field('max_clients', 'For how many', { inputMode: 'numeric' })}
        {field('ends_on', 'Ends', { type: 'date' })}
        {field('reason', 'Reason', { maxLength: 300 })}
        <Button type="submit" disabled={!ok || !!busy}>{busy === 'add' && <Loader2 className="mr-1.5 size-4 animate-spin" />}Create</Button>
        {err && <p role="alert" className="text-sm text-destructive sm:col-span-2 lg:col-span-6">{err}</p>}
      </form>
      <div className="rounded-2xl border bg-card">
        {q.isLoading ? <div className="p-5"><Skeleton className="h-20" /></div>
          : q.isError ? <div className="p-5 text-sm">The codes did not load. <button type="button" className="underline" onClick={() => void q.refetch()}>Try again</button></div>
          : !q.data?.length ? <Empty>No codes yet. A client types one on the start page.</Empty>
          : q.data.map((k) => (
            <div key={k.code} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-5 py-3.5 text-sm last:border-b-0">
              <button type="button" aria-label={`Copy ${k.code}`} className="inline-flex items-center gap-2 font-semibold tracking-wide"
                onClick={() => { void navigator.clipboard.writeText(k.code); toast.success('Copied') }}>{k.code}<Copy className="size-3.5 text-muted-foreground" /></button>
              <span className="tabular-nums">{k.credits.toLocaleString('en')} credits</span>
              <span className="tabular-nums text-muted-foreground">{k.used} of {k.max_clients} used</span>
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{k.reason}{k.ends_on ? `. Ends ${new Date(k.ends_on).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</span>
              <StatusChip tone={k.live ? 'good' : 'neutral'}>{k.live ? 'Live' : 'Ended'}</StatusChip>
              {k.live && <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void run(k.code, () => api.stopCode(k.code))}>Stop</Button>}
            </div>
          ))}
      </div>
    </div>
  )
}
