'use client'

/**
 * Shared pieces for the six self-serve modules: icons, the page frame, the five states
 * (loading, error, empty, locked, populated), the credits-short card and the one UpsellCard.
 */
import { CreditCost } from './credits'
import './ss.css'
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Inter_Tight } from 'next/font/google'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { ssApi, SsCreditsError, type ModuleKey, type SsModule, type SsOverview, type UpsellMoment } from '@/services/ssApi'
import { ICONS, TONE, moduleInfo, type ModuleInfo } from './catalogue'
import { ActionButton, Toast, ssToast } from './mf'
import { useViewOnly } from '@/lib/viewOnly'
import { ModuleIntro, WhatIsThis, useModuleIntro } from './ModuleIntro'

export const ssFont = Inter_Tight({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-inter-tight', display: 'swap' })

/* ── icon ──────────────────────────────────────────────────────────────── */

export function Icon({ name, className, style }: { name: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={cn('i', className)} viewBox="0 0 24 24" aria-hidden="true" style={style}
      dangerouslySetInnerHTML={{ __html: ICONS[name] || '' }} />
  )
}

/* ── data hooks ────────────────────────────────────────────────────────── */

export const SS_KEY = ['ss'] as const

export function useOverview() {
  return useQuery({ queryKey: ['ss', 'overview'], queryFn: ssApi.overview, staleTime: 30_000, retry: 1 })
}

export function useSsInvalidate() {
  const qc = useQueryClient()
  return React.useCallback(() => qc.invalidateQueries({ queryKey: SS_KEY }), [qc])
}

/* ── view-only accounts ──────────────────────────────────────────────── */

/** A view-only login (demo or prospect): the server refuses every write (view_only.py). */
export function useReadOnly(): boolean {
  return useViewOnly().view_only
}

/** Write controls render only for accounts that can write; view-only pages stay calm and complete. */
export function Write({ children }: { children: React.ReactNode }) {
  return useReadOnly() ? null : <>{children}</>
}

/* ── page frame ────────────────────────────────────────────────────────── */

import { SelectionTray } from './selection/SelectionTray'
import { ReviewSwitcher } from './review/ReviewSwitcher'
export function SsPage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('ss min-h-full', ssFont.variable)}>
      <Toast />
      <div className={cn('mx-auto w-full max-w-[1240px] px-4 pb-28 pt-6 sm:px-8 sm:pt-10', className)}>{children}</div>
      <SelectionTray />
      <ReviewSwitcher />
    </div>
  )
}

export function ModuleHeader({ info, right, onWhat }: { info: ModuleInfo; right?: React.ReactNode; onWhat?: () => void }) {
  const ro = useReadOnly()
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div className="min-w-0">
        <span className="num mb-3">{info.n}</span>
        <h1 className="text-[34px] font-extrabold leading-none sm:text-[48px]">{info.title}</h1>
        <p className="mt-3 max-w-[52ch] text-[16px] text-[var(--mute)] sm:text-[17px]">{info.line}</p>
        {onWhat && <WhatIsThis onClick={onWhat} />}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {ro ? <span className="chip">View only</span>
          : right ?? info.cost.map((c, i) => <span key={c} className={cn('chip', i === 0 && /free/i.test(c) && 'l')}>{c}</span>)}
      </div>
    </header>
  )
}

/* ── states ────────────────────────────────────────────────────────────── */

export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-10 w-64 rounded-full" />
      <Skeleton className="h-5 w-96 max-w-full rounded-full" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-36 rounded-[26px]" />)}
      </div>
      <Skeleton className="h-72 rounded-[32px]" />
    </div>
  )
}

export function ErrorState({ title = 'This did not load', error, onRetry }: { title?: string; error?: unknown; onRetry: () => Promise<unknown> | unknown }) {
  const msg = error instanceof Error ? error.message : null
  return (
    <div className="stage grid justify-items-start gap-4 p-8 sm:p-10" role="alert">
      <span className="grid size-12 place-items-center rounded-2xl bg-[var(--bg)]"><Icon name="alert" /></span>
      <div>
        <h2 className="text-[26px] font-bold leading-tight">{title}</h2>
        <p className="mt-2 max-w-[56ch] text-[15px] text-[var(--mute)]">{msg || 'The server did not answer. Nothing was charged.'}</p>
      </div>
      <ActionButton label="Try again" busyLabel="Loading" doneLabel="Loaded" icon="none" resetAfter={1} onAction={onRetry} />
    </div>
  )
}

export function EmptyState({ icon, title, line, children }: { icon: string; title: string; line: string; children?: React.ReactNode }) {
  return (
    <div className="stage grid justify-items-center gap-5 px-6 py-14 text-center sm:py-20">
      <span className="grid size-16 place-items-center rounded-[20px] bg-[var(--bg)]"><Icon name={icon} className="!size-7" /></span>
      <div>
        <h2 className="text-[28px] font-extrabold leading-tight sm:text-[34px]">{title}</h2>
        <p className="mx-auto mt-2 max-w-[48ch] text-[16px] text-[var(--mute)]">{line}</p>
      </div>
      {children}
    </div>
  )
}

/** Credits are short: never an error, always a way forward. */
export function CreditsShort({ error, onDismiss }: { error: SsCreditsError; onDismiss?: () => void }) {
  const router = useRouter()
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-[22px] bg-[var(--lime2)] p-5" role="status">
      <span className="grid size-11 place-items-center rounded-xl bg-[var(--lime)]"><Icon name="coins" /></span>
      <div className="min-w-0 flex-1">
        <div className="text-[16px] font-semibold">You need {error.required || 'more'} credits for this</div>
        <div className="mt-1.5 flex flex-wrap items-center gap-2"><CreditCost n={error.required || 0} state="short" balance={error.balance} size="sm" /><span className="text-[13px] text-[var(--ink2)]">Nothing was charged.</span></div>
      </div>
      <ActionButton label="Top up credits" busyLabel="Opening" doneLabel="Opening" icon="none" resetAfter={2}
        onAction={() => router.push('/billing?tab=overview#topup')} />
      {onDismiss && <button type="button" className="text-[13px] font-semibold text-[var(--mute)] underline underline-offset-4" onClick={onDismiss}>Not now</button>}
    </div>
  )
}

/** Turn a thrown request into a toast, or a credits-short card via the setter. */
export function handleSsError(e: unknown, setShort?: (e: SsCreditsError | null) => void): never {
  if (e instanceof SsCreditsError) { setShort?.(e); ssToast('Not enough credits') }
  else ssToast(e instanceof Error ? e.message : 'Something went wrong')
  throw e
}

/* ── locked module ─────────────────────────────────────────────────────── */

export function LockedModule({ info, module, balance }: { info: ModuleInfo; module?: SsModule; balance: number }) {
  const [open, setOpen] = React.useState(false)
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const invalidate = useSsInvalidate()
  const monthly = module?.monthly_credits ?? 0
  const costLine = monthly > 0
    ? `${monthly} credits now, then ${monthly} each month while it is on. You can switch it off any time.`
    : `Nothing now. ${info.cost.join(', ')} credits, only when you use it.`
  return (
    <div className="grid gap-4">
      <div className="stage grid gap-8 p-6 sm:p-10 md:grid-cols-[1.1fr_1fr] md:items-center">
        <div className="grid justify-items-start gap-5">
          <span className="chip"><Icon name="lock" className="!size-4" />Off for your team</span>
          <h2 className="text-[30px] font-extrabold leading-[1.05] sm:text-[40px]">Turn on {info.title}</h2>
          <ul className="grid gap-2.5">
            {info.does.map((d) => (
              <li key={d} className="flex items-start gap-3 text-[16px]">
                <span className="mt-0.5 grid size-6 flex-none place-items-center rounded-full bg-[var(--lime)]"><Icon name="check" className="!size-3.5" /></span>{d}
              </li>
            ))}
          </ul>
          <Write><ActionButton label={`Turn on ${info.short}`} busyLabel="Opening" doneLabel="Confirm" icon="none" resetAfter={1}
            onAction={() => setOpen(true)} /></Write>
        </div>
        <div className="card grid gap-3 p-6">
          <div className="flex items-center gap-3 text-[13px] font-semibold text-[var(--mute)]"><Icon name={info.icon} />What it costs</div>
          <div className="disp text-[44px] font-extrabold leading-none">{monthly > 0 ? monthly : info.cost[0].replace(/\D+$/, '')}<span className="ml-2 font-sans text-[16px] font-semibold tracking-normal text-[var(--mute)]">credits{monthly > 0 ? ' a month' : ''}</span></div>
          {info.cost.length > 1 && <p className="text-[14px] font-semibold">{info.cost.join(', ')}</p>}
          {monthly > 0 && <CreditCost n={monthly} balance={balance} note="then each month while on" size="sm" className="w-fit" />}
          <p className="text-[14px] text-[var(--mute)]">You have {balance} credits. 1 credit is about {'⃃'}1.</p>
        </div>
      </div>
      {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="ss rounded-[24px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[22px] font-bold">Turn on {info.title}?</AlertDialogTitle>
            <AlertDialogDescription className="text-[15px]">{costLine} You have {balance} credits.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="items-center gap-2">
            <AlertDialogCancel className="rounded-full">Not now</AlertDialogCancel>
            <ActionButton label={monthly > 0 ? `Turn on, ${monthly} credits` : 'Turn on'} busyLabel="Turning on" doneLabel="On" icon="check" resetAfter={0}
              onAction={async () => {
                try { await ssApi.setModule(info.key, true) } catch (e) { setOpen(false); handleSsError(e, setShort) }
                ssToast(`${info.title} is on`)
                setOpen(false)
                await invalidate()
              }} />
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

/* ── gate: loading / error / locked / paused around a module page ─────── */

export function ModuleGate({ moduleKey, children, alwaysOpen }: {
  moduleKey: ModuleKey
  /** The page also holds records the brand owns (briefs): never lock it, only the paid actions. */
  alwaysOpen?: boolean
  children: (ctx: { module: SsModule; overview: SsOverview }) => React.ReactNode
}) {
  const info = moduleInfo(moduleKey)
  const ov = useOverview()
  const intro = useModuleIntro(moduleKey, !!ov.data)
  const m0 = ov.data?.modules.find((x) => x.key === moduleKey)
  const dialog = <ModuleIntro moduleKey={moduleKey} module={m0} overview={ov.data} open={intro.open} onOpenChange={intro.setOpen} />
  const what = () => intro.setOpen(true)
  if (ov.isLoading) return <><ModuleHeader info={info} /><PageSkeleton /></>
  if (ov.isError || !ov.data) return <><ModuleHeader info={info} /><ErrorState error={ov.error} onRetry={() => ov.refetch()} /></>
  const m = ov.data.modules.find((x) => x.key === moduleKey) || { key: moduleKey, status: 'off', monthly_credits: 0 } as SsModule
  if (m.status === 'off' && !ov.data.is_superadmin && !alwaysOpen) {
    return <><ModuleHeader info={info} onWhat={what} /><LockedModule info={info} module={m} balance={ov.data.credits.balance} />{dialog}</>
  }
  return (
    <>
      <ModuleHeader info={info} onWhat={what} />
      {dialog}
      {m.status === 'paused' && <PausedBanner info={info} module={m} />}
      {children({ module: m, overview: ov.data })}
    </>
  )
}

function PausedBanner({ info, module }: { info: ModuleInfo; module: SsModule }) {
  const router = useRouter()
  return (
    <div className="mb-6 flex flex-wrap items-center gap-4 rounded-[22px] bg-[var(--lime2)] p-5" role="status">
      <span className="grid size-11 place-items-center rounded-xl bg-[var(--lime)]"><Icon name="coins" /></span>
      <div className="min-w-0 flex-1">
        <div className="text-[16px] font-semibold">{info.title} is paused</div>
        <div className="text-[14px] text-[var(--ink2)]">The monthly {module.monthly_credits} credits could not be taken. Top up and it starts again.</div>
      </div>
      <ActionButton label="Top up credits" busyLabel="Opening" doneLabel="Opening" resetAfter={2} onAction={() => router.push('/billing?tab=overview#topup')} />
    </div>
  )
}

/* ── the one UpsellCard ────────────────────────────────────────────────── */

export interface UpsellProps {
  moment: UpsellMoment
  eyebrow: string
  icon: string
  title: string
  line: string
  cta: string
  doneLabel?: string
  payload?: Record<string, unknown>
  /** Navigate after recording, e.g. the brief form. */
  href?: string
  className?: string
  framed?: boolean
}

export function UpsellCard({ moment, eyebrow, icon, title, line, cta, doneLabel = 'Sent to our team', payload, href, className, framed }: UpsellProps) {
  const router = useRouter()
  if (useReadOnly()) return null // eslint-disable-line react-hooks/rules-of-hooks
  const body = (
    <div className={cn('grid h-full content-start gap-3 rounded-[24px] bg-[var(--bg)] p-6', !framed && 'card', className)}
      style={{ gridTemplateRows: 'auto auto 1fr auto' }}>
      <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[var(--mute)]">
        <span className="grid size-8 place-items-center rounded-[10px] bg-[var(--stage)] text-[var(--ink)]"><Icon name={icon} className="!size-[18px]" /></span>{eyebrow}
      </span>
      <h3 className="text-[21px] font-bold leading-[1.15]">{title}</h3>
      <p className="text-[14px] text-[var(--mute)]">{line}</p>
      <div>
        <ActionButton label={cta} busyLabel="Sending" doneLabel={doneLabel} icon={href ? 'check' : 'send'} resetAfter={href ? 1 : 0}
          onAction={async () => {
            try { await ssApi.upsell(moment, payload || {}) } catch (e) { handleSsError(e) }
            if (href) router.push(href)
            else ssToast('Our team will be in touch within a day')
          }} />
      </div>
    </div>
  )
  return body
}

/* ── small bits ────────────────────────────────────────────────────────── */

export function TypeBadge({ type, className }: { type: 'Reel' | 'Carousel' | 'Story' | 'Post'; className?: string }) {
  const tone = TONE[type]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-2.5 text-[12px] font-semibold', className)}
      style={{ background: tone[1], color: tone[0] }}>
      <Icon name={type} className="!size-[14px]" />{type}
    </span>
  )
}

export function Avatar({ src, name, size = 40, className }: { src?: string | null; name: string; size?: number; className?: string }) {
  const [bad, setBad] = React.useState(false)
  if (!src || bad) {
    return (
      <span className={cn('grid flex-none place-items-center rounded-full bg-[var(--stage)] font-semibold text-[var(--ink2)]', className)}
        style={{ width: size, height: size, fontSize: size * 0.38 }}>{(name || '?').replace('@', '').slice(0, 1).toUpperCase()}</span>
    )
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" onError={() => setBad(true)} className={cn('flex-none rounded-full object-cover', className)} style={{ width: size, height: size }} />
}

export function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-[22px] font-bold leading-tight">{title}</h2>
        {sub && <p className="mt-1 text-[14px] text-[var(--mute)]">{sub}</p>}
      </div>
      {right}
    </div>
  )
}

export { Link }
