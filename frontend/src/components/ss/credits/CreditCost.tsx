'use client'

/**
 * One credits pill for every self-serve screen. States:
 *   free     "Free" or "First one free"
 *   cost     "Uses 40 credits" (before acting); turns into "short" by itself when the balance is lower
 *   short    "Needs 40 credits, you have 12" with Top up (to /billing)
 *   charging "Using 40 credits" (in progress)
 *   charged  "40 credits used, 1,160 left"
 *   failed   "Not charged" / refunded  "40 credits refunded"
 * The balance comes from the shared overview query, so every pill agrees with the sidebar.
 * Contrast: ink on white or warm grey, never lime text; lime only as the free surface.
 */
import * as React from 'react'
import Link from 'next/link'
import { Check, Coins, Loader2, RotateCcw, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PLANS_URL, useNeedsPlan } from '@/hooks/useNeedsPlan'
import { useOverview } from '../ui'

export type CreditState = 'free' | 'cost' | 'short' | 'charging' | 'charged' | 'failed' | 'refunded'

export interface CreditCostProps {
  /** Credits the action uses. */
  n: number
  state?: CreditState
  /** For "free": say "First one free" instead of "Free". */
  firstFree?: boolean
  /** Override the balance (otherwise read from the overview). */
  balance?: number | null
  /** Extra words after the main line, e.g. "charged when the plan is ready". */
  note?: string
  size?: 'sm' | 'md'
  className?: string
}

const fmt = (n: number) => n.toLocaleString('en-GB')
const word = (n: number) => `${fmt(n)} credit${n === 1 ? '' : 's'}`

export function useCreditBalance(): number | null {
  const ov = useOverview()
  return ov.data?.credits?.balance ?? null
}

export function CreditCost({ n, state = 'cost', firstFree, balance, note, size = 'md', className }: CreditCostProps) {
  const live = useCreditBalance()
  const bal = balance !== undefined ? balance : live
  const noPlan = useNeedsPlan()
  const s: CreditState = state === 'cost' && bal != null && bal < n ? 'short' : state
  const sm = size === 'sm'
  const base = cn('inline-flex max-w-full items-center gap-2 rounded-full font-semibold tabular-nums transition-colors duration-300',
    sm ? 'h-8 px-3 text-[12px]' : 'h-10 px-4 text-[14px]', className)
  const icon = sm ? 'size-3.5' : 'size-4'

  let tone = 'bg-[var(--stage)] text-[var(--ink)]'
  let ic: React.ReactNode = <Coins className={icon} strokeWidth={2.2} aria-hidden="true" />
  let main = `Uses ${word(n)}`
  let sub: string | null = note ?? null
  let action: React.ReactNode = null

  if (s === 'free') {
    tone = 'bg-[var(--lime)] text-[#0d0f12]'
    ic = <Check className={icon} strokeWidth={2.6} aria-hidden="true" />
    main = firstFree ? 'First one free' : 'Free'
  } else if (s === 'short') {
    tone = 'bg-[#fce9e8] text-[#8c1d18]'
    main = `Needs ${word(n)}`
    sub = bal != null ? `you have ${fmt(bal)}` : null
    action = <Link href={noPlan ? PLANS_URL : '/billing'} className="ml-1 rounded-full bg-[#0d0f12] px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-[#2a2e35]">{noPlan ? 'Choose a plan' : 'Top up'}</Link>
  } else if (s === 'charging') {
    tone = 'bg-[var(--ink)] text-[var(--bg)]'
    ic = <Loader2 className={cn(icon, 'animate-spin motion-reduce:animate-none')} aria-hidden="true" />
    main = `Using ${word(n)}`
  } else if (s === 'charged') {
    tone = 'bg-[var(--ink)] text-[var(--bg)]'
    ic = <Check className={icon} strokeWidth={2.6} aria-hidden="true" />
    main = `${word(n)} used`
    sub = bal != null ? `${fmt(bal)} left` : sub
  } else if (s === 'failed') {
    tone = 'bg-[var(--stage)] text-[var(--ink)]'
    ic = <X className={icon} strokeWidth={2.4} aria-hidden="true" />
    main = 'Not charged'
  } else if (s === 'refunded') {
    tone = 'bg-[var(--stage)] text-[var(--ink)]'
    ic = <RotateCcw className={icon} strokeWidth={2.2} aria-hidden="true" />
    main = `${word(n)} refunded`
  }

  return (
    <span role="status" aria-live="polite" className={cn(base, tone)}>
      {ic}
      <span key={s + main} className="truncate animate-in fade-in slide-in-from-bottom-0.5 duration-200 motion-reduce:animate-none">
        {main}{sub ? <span className="font-medium opacity-90">{`, ${sub}`}</span> : null}
      </span>
      {action}
    </span>
  )
}
