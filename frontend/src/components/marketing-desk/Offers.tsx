'use client'

import * as React from 'react'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Aed, Panel } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { useConfirm } from '@/components/console/confirm'
import { ApiError, marketingApi as api, type Offer, type Plan } from '@/services/marketingApi'
import { toast } from 'sonner'
import { Act, Chip, Field, n, SELECT, useAct, useLoad, type Go } from './kit'

const KINDS = [['percent', 'A percentage off'], ['amount', 'An amount off'], ['bonus', 'Bonus credits'], ['pack', 'A limited edition pack']] as const
const ON = { plan: "a plan's first payment", topup: 'a credit top-up', both: 'a plan or a top-up' }
export const longDay = (v: string) => new Date(`${v}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
export const PLANS: [Plan, string][] = [['starter', 'Starter'], ['growth', 'Growth'], ['pro', 'Pro']]
export type Period = '' | 'monthly' | 'annual'

/** 'a plan', 'a Growth plan', 'an annual Starter or Growth plan'. The same words the server prints. */
export function whichPlan(plans: Plan[], period: Period) {
  const names = PLANS.filter(([k]) => plans.includes(k)).map(([, l]) => l)
  const some = names.length && names.length < 3 ? (names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}` : names[0]) : ''
  const words = [period, some, 'plan'].filter(Boolean).join(' ')
  return `${/^[aeiou]/i.test(words) ? 'an' : 'a'} ${words}`
}

/** Which plans, which billing and from when. Used by New offer and by Email for a brand. */
export function Limits({ plans, period, starts_on, onChange, applies = 'plan' }: {
  plans: Plan[]; period: Period; starts_on: string; applies?: Offer['applies']; onChange: (x: { plans?: Plan[]; period?: Period; starts_on?: string }) => void
}) {
  return <>
    {applies !== 'topup' && <fieldset className="grid gap-1.5 text-sm font-medium"><legend className="mb-1.5">Plans it works on</legend>
      <div className="flex h-10 flex-wrap items-center gap-4">{PLANS.map(([k, l]) => (
        <label key={k} className="flex items-center gap-2 font-normal"><input type="checkbox" className="size-4 accent-foreground" checked={plans.includes(k)}
          onChange={(e) => onChange({ plans: e.target.checked ? [...plans, k] : plans.filter((x) => x !== k) })} />{l}</label>))}</div>
      <span className="text-xs font-normal text-muted-foreground">{plans.length === 0 || plans.length === 3 ? 'Every plan.' : `Only ${whichPlan(plans, '').slice(2)}.`}</span></fieldset>}
    {applies !== 'topup' && <Field label="Billing"><select className={SELECT} value={period} onChange={(e) => onChange({ period: e.target.value as Period })}>
      <option value="">Monthly or annual</option><option value="monthly">Monthly only</option><option value="annual">Annual only</option></select></Field>}
    <Field label="Starts" hint="Leave empty to start now."><Input type="date" value={starts_on} onChange={(e) => onChange({ starts_on: e.target.value })} /></Field>
  </>
}

export function Offers({ go }: { go: Go }) {
  const { data, failed, reload } = useLoad(api.offers)
  const [v, setV] = React.useState({ name: '', code: '', kind: 'percent' as Offer['kind'], value: '10', price_aed: '', applies: 'plan' as Offer['applies'], cap: '50', ends_on: '', private_to: '', plans: [] as Plan[], period: '' as Period, starts_on: '' })
  const { busy, act } = useAct()
  const confirm = useConfirm()
  const set = (x: Partial<typeof v>) => setV({ ...v, ...x })
  const what = v.kind === 'percent' ? `${v.value || '?'}% off` : v.kind === 'amount' ? <><Aed>{n(Number(v.value))}</Aed> off</> : v.kind === 'bonus' ? `${n(Number(v.value))} extra credits` : `${n(Number(v.value))} credits`
  const plan = whichPlan(v.plans, v.period)
  const onWhat = v.applies === 'topup' ? ON.topup : v.applies === 'plan' ? `${plan}'s first payment` : plan === 'a plan' ? ON.both : `${plan}'s first payment or a credit top-up`
  const ready = v.name.trim() && v.code.length >= 4 && Number(v.value) > 0 && Number(v.cap) > 0 && (v.kind !== 'pack' || Number(v.price_aed) > 0)

  const make = async (sure = false) => {
    setErr('')
    try {
      const o = await api.makeOffer({ ...v, value: Number(v.value), cap: Number(v.cap), price_aed: v.kind === 'pack' ? Number(v.price_aed) : null, ends_on: v.ends_on || null, starts_on: v.starts_on || null, plans: v.plans.length ? v.plans : null, period: v.period || null, private_to: v.private_to || null, sure })
      toast.success(`${o.code} works at checkout now`)
      set({ name: '', code: '' }); await reload()
    } catch (e) {
      if (e instanceof ApiError && e.message.startsWith('BIG:')) {
        if (await confirm({ kind: 'routine', title: `That is about ${e.message.slice(4)}% off`, body: 'It is more than the 30% you set as a limit. Make it live anyway?', confirmLabel: 'Yes, make it live' })) return make(true)
      } else setErr(e instanceof Error ? e.message : 'That did not work. Try again.')
    }
  }
  const [err, setErr] = React.useState('')
  return (
    <div className="space-y-ds-5">
      <Panel title="New offer" description="A code to type at checkout. One code for each purchase.">
        <form className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]" onSubmit={(e) => { e.preventDefault(); void act('make', () => make()) }}>
          <div className="grid content-start items-start gap-4 sm:grid-cols-2">
            <Field label="Name"><Input value={v.name} maxLength={60} required placeholder="Ramadan Ready" onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="Code"><Input value={v.code} maxLength={18} required placeholder="RAMADAN27" spellCheck={false} onChange={(e) => set({ code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} /></Field>
            <Field label="What they get"><select className={SELECT} value={v.kind} onChange={(e) => set({ kind: e.target.value as Offer['kind'] })}>{KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
            <Field label={v.kind === 'percent' ? 'Percent' : v.kind === 'amount' ? 'AED off' : 'Credits'}><Input type="number" min={1} required value={v.value} onChange={(e) => set({ value: e.target.value })} /></Field>
            {v.kind === 'pack' ? <Field label="Price in AED, before VAT"><Input type="number" min={1} required value={v.price_aed} onChange={(e) => set({ price_aed: e.target.value })} /></Field>
              : <Field label="Works on"><select className={SELECT} value={v.applies} onChange={(e) => set({ applies: e.target.value as Offer['applies'] })}><option value="plan">A plan, first payment</option><option value="topup">A credit top-up</option><option value="both">Both</option></select></Field>}
            <Field label="How many brands"><Input type="number" min={1} required value={v.cap} onChange={(e) => set({ cap: e.target.value })} /></Field>
            {v.kind !== 'pack' && <Limits plans={v.plans} period={v.period} starts_on={v.starts_on} applies={v.applies} onChange={set} />}
            {v.kind === 'pack' && <Field label="Starts" hint="Leave empty to start now."><Input type="date" value={v.starts_on} onChange={(e) => set({ starts_on: e.target.value })} /></Field>}
            <Field label="Ends"><Input type="date" value={v.ends_on} onChange={(e) => set({ ends_on: e.target.value })} /></Field>
            <Field label="Only for one brand" hint="Their login email or website. Leave empty for everyone."><Input value={v.private_to} onChange={(e) => set({ private_to: e.target.value })} /></Field>
          </div>
          <div className="grid content-start gap-4">
            <div className="rounded-ds-2xl bg-[#1D3E1F] p-7 text-white" aria-live="polite">
              <p className="text-sm text-white/75">{v.name || 'Your offer'}</p>
              <p className="mt-2 break-all text-3xl font-semibold tracking-tight">{v.code || 'CODE'}</p>
              <p className="mt-5 text-lg font-medium [&_span]:text-white">{what}</p>
              <p className="mt-1 text-sm text-white/75">{v.kind === 'pack' ? <>For <span className="[&_span]:text-white/75"><Aed>{n(Number(v.price_aed))}</Aed></span>, for brands already on a plan.</> : `On ${onWhat}.`} {v.cap === '1' ? 'For one brand only.' : `First ${v.cap || '?'} brands.`}{v.starts_on && ` Starts ${longDay(v.starts_on)}.`}{v.ends_on && ` Ends ${longDay(v.ends_on)}.`}</p>
            </div>
            {err && <p role="alert" className="text-sm font-medium text-destructive">{err}</p>}
            <div><Act type="submit" busy={busy === 'make'} disabled={!ready}>Make it live</Act></div>
          </div>
        </form>
      </Panel>
      <ReadState failed={failed} loading={!data && !failed} empty={!data?.length} what="your offers" onRetry={reload} skeleton={<Skeleton className="h-40 w-full rounded-ds-xl" />}>
        <ul className="grid gap-3">{data?.map((o) => (
          <li key={o.id} className="grid gap-4 rounded-ds-2xl border bg-card p-5 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center">
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><b className="text-[15px] font-semibold">{o.name}</b><Chip tone={o.live ? 'good' : o.soon ? 'warn' : 'plain'}>{o.live ? 'Live' : o.soon && !o.closed_at ? `Starts ${longDay(o.starts_on!)}` : 'Ended'}</Chip>{o.private_to && <Chip>Only {o.private_to}</Chip>}</div>
              <p className="mt-1 text-sm text-muted-foreground">{o.code}. {o.line}</p></div>
            <p className="text-sm md:text-right"><b className="text-lg font-semibold tabular-nums">{o.used} of {n(o.cap)}</b> taken<span className="block text-muted-foreground"><Aed>{n(o.sales_aed)}</Aed> sold</span></p>
            {(o.live || (o.soon && !o.closed_at)) && <div className="flex gap-2"><Act size="sm" variant="outline" onClick={() => go('email', { offer: o.code })}>Put it in an email</Act>
              <Act size="sm" variant="ghost" busy={busy === o.id} onClick={async () => { if (await confirm({ kind: 'routine', title: `End ${o.name}?`, body: 'The code stops working at checkout.', confirmLabel: 'End it' })) { await act(o.id, () => api.stopOffer(o.id), 'Ended'); await reload() } }}>End it</Act></div>}
          </li>))}</ul>
      </ReadState>
    </div>
  )
}
