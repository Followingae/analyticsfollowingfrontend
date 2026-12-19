'use client'

/**
 * /billing, the self-serve part: plan, credits with usage by module, module switches,
 * change plan, top-ups, payment method, cancel, and the low-credit banner.
 * Invoices stay on their own tab (the existing grid).
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { ssApi, dirhams, SsCreditsError, type ModuleKey, type SsBilling as Billing } from '@/services/ssApi'
import { MODULES, moduleInfo } from './catalogue'
import { ActionButton, HoldToConfirm, QuantityStepper, Segmented, SwitchRow, ssToast } from './mf'
import { CreditsShort, ErrorState, Icon, SectionTitle, ssFont, useOverview, useSsInvalidate, Write } from './ui'
import './ss.css'

const go = (url?: string | null) => { if (url && url !== '#') window.location.href = url }

export function SsBillingOverview({ onSeeInvoices }: { onSeeInvoices?: () => void }) {
  const q = useQuery({ queryKey: ['ss', 'billing'], queryFn: ssApi.billing.get })
  return (
    <div className={cn('ss grid gap-8', ssFont.variable)}>
      {q.isLoading ? <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-56 rounded-[28px]" /><Skeleton className="h-56 rounded-[28px]" /></div>
        : q.isError || !q.data ? <ErrorState title="Your plan and credits did not load" error={q.error} onRetry={() => q.refetch()} />
          : <Body b={q.data} refetch={() => q.refetch()} onSeeInvoices={onSeeInvoices} />}
    </div>
  )
}

function Body({ b, refetch, onSeeInvoices }: { b: Billing; refetch: () => void; onSeeInvoices?: () => void }) {
  const [interval, setInterval] = React.useState<'monthly' | 'annual'>(b.plan.interval === 'annual' ? 'annual' : 'monthly')
  const low = b.credits.balance < b.credits.next_charge
  const usageTotal = Math.max(1, ...b.usage.map((u) => u.credits))
  const ends = b.plan.renews_at ? new Date(b.plan.renews_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null
  const paid = b.plan.status !== 'free' && b.plan.status !== 'canceled'

  React.useEffect(() => {
    if (window.location.hash === '#topup') setTimeout(() => document.getElementById('topup')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300)
  }, [])

  return (
    <>
      {low && (
        <div className="flex flex-wrap items-center gap-4 rounded-[22px] bg-[var(--lime2)] p-5" role="status">
          <span className="grid size-11 place-items-center rounded-xl bg-[var(--lime)]"><Icon name="coins" /></span>
          <div className="min-w-0 flex-1">
            <div className="text-[16px] font-semibold">Your credits will not cover the next monthly charge</div>
            <div className="text-[14px] text-[var(--ink2)]">{b.credits.next_charge} credits are due{b.credits.next_charge_at ? ` on ${new Date(b.credits.next_charge_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}` : ''}; you have {b.credits.balance}. Modules pause if it cannot be taken.</div>
          </div>
          <Write><ActionButton label={b.needs_plan ? 'Choose a plan' : 'Top up now'} busyLabel="Opening" doneLabel="Opening" resetAfter={1}
            onAction={() => document.getElementById(b.needs_plan ? 'plans' : 'topup')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} /></Write>
        </div>
      )}

      <section className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div className="card grid content-start gap-5 p-6">
          <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[var(--mute)]"><Icon name="grid" className="!size-[18px]" />Your plan</span>
          <div>
            <div className="disp text-[40px] font-extrabold leading-none">{b.plan.label}</div>
            <div className="mt-2 text-[15px] text-[var(--mute)]">
              {b.plan.price_cents != null && paid ? <>{dirhams(b.plan.price_cents)} {b.plan.interval === 'annual' ? 'a year' : 'a month'} · </> : null}
              {b.credits.included_month.toLocaleString('en')} credits a month
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={cn('chip', b.plan.status === 'past_due' ? 'bg-[var(--warn-t)]' : 'l')}>
              {({ active: 'Active', trialing: 'Free trial', past_due: 'Payment due', canceled: 'Cancelled', free: 'No plan' } as const)[b.plan.status]}
            </span>
            {ends && <span className="chip">{b.plan.cancel_at_period_end ? `Ends ${ends}` : `Renews ${ends}`}</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Write><ActionButton label="Change plan" busyLabel="Opening" doneLabel="Below" resetAfter={1}
              onAction={() => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} /></Write>
            {onSeeInvoices && <ActionButton label="Invoices" tone="light" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={onSeeInvoices} />}
          </div>
        </div>

        <div className="card grid content-start gap-5 p-6">
          <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[var(--mute)]"><Icon name="coins" className="!size-[18px]" />Credits</span>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <div className="disp text-[48px] font-extrabold leading-none tabular-nums">{b.credits.balance.toLocaleString('en')}</div>
            <div className="pb-1 text-[14px] text-[var(--mute)]">left · next monthly charge {b.credits.next_charge} · 1 credit is about {'⃃'}1</div>
          </div>
          <div>
            <div className="mb-2 text-[13px] font-semibold text-[var(--mute)]">Used this month, by module</div>
            {b.usage.length === 0 ? <p className="text-[14px] text-[var(--mute)]">Nothing used yet this month.</p> : (
              <ul className="grid gap-2">
                {b.usage.map((u) => (
                  <li key={u.module} className="grid grid-cols-[minmax(0,140px)_1fr_auto] items-center gap-3 text-[14px]">
                    <span className="truncate font-semibold">{u.label}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-[var(--stage)]"><span className="block h-full rounded-full bg-[var(--ink)]" style={{ width: `${(u.credits / usageTotal) * 100}%` }} /></span>
                    <span className="tabular-nums text-[var(--mute)]">{u.credits}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {b.ledger && b.ledger.length > 0 && (
            <details className="group">
              <summary className="cursor-pointer list-none text-[13px] font-semibold underline underline-offset-4">Every charge and credit</summary>
              <ul className="mt-3 grid gap-1.5">
                {b.ledger.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-1.5 text-[13px]">
                    <span>{l.label}<span className="ml-2 text-[var(--mute)]">{new Date(l.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></span>
                    <span className={cn('tabular-nums font-semibold', l.credits > 0 && 'text-[var(--good)]')}>{l.credits > 0 ? `+${l.credits}` : l.credits}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </section>

      <ModuleSwitches balance={b.credits.balance} />

      <section id="plans" className="scroll-mt-24">
        <SectionTitle title="Change plan" sub="Annual is two months free."
          right={<Segmented options={['Monthly', 'Annual']} value={interval === 'annual' ? 'Annual' : 'Monthly'} onChange={(v: string) => setInterval(v === 'Annual' ? 'annual' : 'monthly')} />} />
        <div className="grid gap-3 md:grid-cols-3">
          {b.plans.map((p) => {
            const current = p.current || p.key === b.plan.key
            return (
              <div key={p.key} className={cn('card grid content-start gap-4 p-6', current && 'shadow-[0_0_0_2px_var(--ink)]')}>
                <div className="flex items-center justify-between gap-2">
                  <b className="disp text-[24px] font-extrabold">{p.label}</b>
                  {current && <span className="chip l">Your plan</span>}
                </div>
                <div>
                  <span className="disp text-[36px] font-extrabold leading-none">{dirhams(interval === 'annual' ? p.annual_cents : p.monthly_cents)}</span>
                  <span className="ml-1.5 text-[14px] text-[var(--mute)]">{interval === 'annual' ? 'a year' : 'a month'}</span>
                </div>
                <div className="text-[15px] font-semibold">{p.credits_month.toLocaleString('en')} credits a month</div>
                {current && (b.plan.interval || 'monthly') === interval ? <span className="text-[13px] text-[var(--mute)]">You are on this plan.</span> : (
                  <Write><ActionButton label={current ? `Switch to ${interval}` : `Move to ${p.label}`} busyLabel="Opening checkout" doneLabel="Opening" icon="none" resetAfter={3}
                    onAction={async () => { const r = await ssApi.billing.checkoutPlan(p.key, interval); go(r.url) }} /></Write>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <section id="topup" hidden={b.needs_plan} className="scroll-mt-24">
        <SectionTitle title="Top up credits" sub="Paid by card through Stripe. Credits land as soon as it clears." />
        <div className="grid gap-3 md:grid-cols-2">
          {b.topups.map((t) => (
            <div key={t.key} className="card flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <div className="disp text-[30px] font-extrabold leading-none">{t.credits.toLocaleString('en')} credits</div>
                <div className="mt-1.5 text-[14px] text-[var(--mute)]">{dirhams(t.price_cents)} · {dirhams(Math.round(t.price_cents / t.credits))} a credit</div>
              </div>
              <Write><QuantityStepper price={t.price_cents / 100} addLabel="Buy" checkoutLabel="Pay" doneLabel="Opening Stripe" max={10}
                onCheckout={async (qty: number) => { const r = await ssApi.billing.topup(t.key, qty); go(r.url) }} /></Write>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card grid content-start gap-4 p-6">
          <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[var(--mute)]"><Icon name="card" className="!size-[18px]" />Payment method</span>
          {b.payment_method ? (
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-14 place-items-center rounded-lg bg-[var(--stage)] text-[12px] font-bold">{b.payment_method.brand}</span>
              <div><div className="text-[16px] font-semibold tabular-nums">•••• {b.payment_method.last4}</div><div className="text-[13px] text-[var(--mute)]">Expires {b.payment_method.exp}</div></div>
            </div>
          ) : <p className="text-[14px] text-[var(--mute)]">No card on file. Add one when you choose a plan.</p>}
          {b.can_manage_card !== false && (
            <Write><ActionButton label={b.payment_method ? 'Update card' : 'Add a card'} busyLabel="Opening Stripe" doneLabel="Opening" resetAfter={3}
              onAction={async () => { const r = await ssApi.billing.portal(); go(r.url) }} /></Write>
          )}
        </div>
        <CancelCard b={b} refetch={refetch} />
      </section>
    </>
  )
}

function CancelCard({ b, refetch }: { b: Billing; refetch: () => void }) {
  const invalidate = useSsInvalidate()
  const ends = b.plan.renews_at ? new Date(b.plan.renews_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'the end of this period'
  if (b.plan.status === 'free' || b.plan.status === 'canceled') {
    return (
      <div className="card grid content-start gap-3 p-6">
        <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[var(--mute)]"><Icon name="clock" className="!size-[18px]" />Cancel</span>
        <p className="text-[14px] text-[var(--mute)]">Nothing to cancel. You are not on a paid plan.</p>
      </div>
    )
  }
  return (
    <div className="card grid content-start gap-4 p-6">
      <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[var(--mute)]"><Icon name="clock" className="!size-[18px]" />Cancel</span>
      {b.plan.cancel_at_period_end ? (
        <>
          <p className="text-[15px]">Your plan ends on {ends}. Everything keeps working until then.</p>
          <Write><ActionButton label="Keep my plan" busyLabel="Saving" doneLabel="Kept" icon="check" resetAfter={0}
            onAction={async () => { await ssApi.billing.resume(); ssToast('Your plan carries on.'); refetch(); invalidate() }} /></Write>
        </>
      ) : (
        <>
          <p className="text-[15px]">Cancel at any time. Your plan keeps working until {ends}.</p>
          <Write><HoldToConfirm label="Cancel my plan" hint="Hold to cancel" doneLabel="Cancelled" danger
            onConfirm={async () => {
              try { await ssApi.billing.cancel(); ssToast(`Cancelled. Your plan works until ${ends}.`); refetch(); invalidate() } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not cancel') }
            }} /></Write>
        </>
      )}
    </div>
  )
}

/* ── module subscriptions ──────────────────────────────────────────────── */

function ModuleSwitches({ balance }: { balance: number }) {
  const ov = useOverview()
  const invalidate = useSsInvalidate()
  const [ask, setAsk] = React.useState<ModuleKey | null>(null)
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const [, force] = React.useReducer((x: number) => x + 1, 0)
  if (!ov.data) return null

  const flip = async (key: ModuleKey, on: boolean) => {
    try { await ssApi.setModule(key, on); ssToast(`${moduleInfo(key).title} is ${on ? 'on' : 'off'}`) }
    catch (e) { if (e instanceof SsCreditsError) setShort(e); else ssToast(e instanceof Error ? e.message : 'Could not change that') }
    await invalidate(); force()
  }
  const info = ask ? moduleInfo(ask) : null
  const askModule = ask ? ov.data.modules.find((m) => m.key === ask) : null

  return (
    <section>
      <SectionTitle title="Your modules" sub="Monthly modules take their credits on the renewal date. Switch off any time; it stays on until then." />
      {short && <div className="mb-3"><CreditsShort error={short} onDismiss={() => setShort(null)} /></div>}
      <div className="grid gap-3 md:grid-cols-2">
        {MODULES.map((mi) => {
          const m = ov.data!.modules.find((x) => x.key === mi.key)
          const on = m?.status === 'on' || m?.status === 'paused'
          return (
            <div key={mi.key} className="card grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
              <span className={cn('grid size-11 flex-none place-items-center rounded-xl', on ? 'bg-[var(--lime)]' : 'bg-[var(--stage)]')}><Icon name={mi.icon} /></span>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-semibold">{mi.title}{m?.status === 'paused' && <span className="chip ml-2 !py-0.5 !text-[11px]">Paused</span>}</div>
                <div className="text-[13px] text-[var(--mute)]">
                  {m?.monthly_credits ? `${m.monthly_credits} credits a month` : mi.cost.join(', ')}
                  {on && m?.renews_at ? ` · renews ${new Date(m.renews_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ''}
                </div>
              </div>
              {m?.kind === 'per_use' || (!m?.kind && !m?.monthly_credits) ? (
                <span className="chip col-span-2 justify-self-start sm:col-span-1 sm:justify-self-end">Pay as you go</span>
              ) : (
                <Write><div className="col-span-2 sm:col-span-1"><SwitchRow label={on ? 'On' : 'Off'} offLabel="" on={on} width={140}
                  onChange={(next: boolean) => { if (next && (m?.monthly_credits ?? 0) > 0) setAsk(mi.key); else void flip(mi.key, next) }} /></div></Write>
              )}
            </div>
          )
        })}
      </div>
      <AlertDialog open={!!ask} onOpenChange={(o: boolean) => { if (!o) { setAsk(null); force() } }}>
        <AlertDialogContent className="ss rounded-[24px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[22px] font-bold">Turn on {info?.title}?</AlertDialogTitle>
            <AlertDialogDescription className="text-[15px]">
              {askModule?.monthly_credits} credits now, then {askModule?.monthly_credits} each month while it is on. You have {balance} credits.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="items-center gap-2">
            <AlertDialogCancel className="rounded-full">Not now</AlertDialogCancel>
            <ActionButton label={`Turn on, ${askModule?.monthly_credits ?? 0} credits`} busyLabel="Turning on" doneLabel="On" icon="check" resetAfter={0}
              onAction={async () => { const k = ask!; setAsk(null); await flip(k, true) }} />
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
