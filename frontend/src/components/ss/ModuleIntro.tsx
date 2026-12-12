'use client'

/**
 * The first time a brand opens a module page, one dialog says what the module is (founder,
 * 11 Dec 2026): a hero photograph on the left, the module name, one headline, what it does and
 * what they get, the cost, one MetalForge action and a quiet "Not now". The same dialog opens
 * later from "What is this?" in the module header. At phone width the photograph sits on top.
 *
 * Seen-once is kept per browser and module in localStorage (there is no per-team preference
 * store on the server yet). `?intro=1` opens it on any visit, for review.
 * Photographs: public/ss/intro, from Lummi (free licence), sources in the README there.
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { ssApi, SsCreditsError, type ModuleKey, type SsModule, type SsOverview } from '@/services/ssApi'
import { moduleInfo } from './catalogue'
import { ActionButton, ssToast } from './mf'
import { CreditsShort, Icon, handleSsError, ssFont, useReadOnly, useSsInvalidate } from './ui'

type Copy = { headline: string; lines: string[]; alt: string }

const COPY: Record<ModuleKey, Copy> = {
  account: {
    headline: 'Find out what actually lifts your reach.',
    lines: ['We read your public Instagram posts. You never give us a password and we never post.',
            'You get three plain findings, your best hour and day, and the format that works for you.'],
    alt: 'A woman smiling at her phone',
  },
  mentions: {
    headline: 'See every creator who posted about you for free.',
    lines: ['Each week we catch the posts that tag you, from creators you never paid.',
            'You see what those posts would have cost, and can ask to reuse one or invite the creator back.'],
    alt: 'A creator taking a photo of herself in the city',
  },
  competitors: {
    headline: 'Know who is fighting for your audience.',
    lines: ['We suggest your rivals and you confirm three to eight.',
            'Every week you see your share of voice, and which creators post for them and how often.'],
    alt: 'Runners racing across an orange track',
  },
  planner: {
    headline: 'A month of posts, drafted from what works for you.',
    lines: ['Your plan is built from your own report: the right formats, days and times.',
            'Approve, move or rewrite each post, then add it to your calendar.'],
    alt: 'An open planner and a pen on a desk',
  },
  match: {
    headline: 'The right creators for your goal, with the reasons.',
    lines: ['Tell us the goal, the budget and where. We rank active creators in our database by fit.',
            'Ask for prices and our team replies within a day, free.'],
    alt: 'A team planning a shoot around a table of cameras',
  },
  briefs: {
    headline: 'A campaign brief, written for you.',
    lines: ['We draft the brief from your report, your plan and the creators you picked.',
            'Approve it and our team sends you a quote within a day.'],
    alt: 'Hands placing a stack of paper on a desk',
  },
}

const seenKey = (k: ModuleKey) => `ss-intro-seen:${k}`

/** Open until anyone on the team has seen it (GET /ss/intros), or with ?intro=1; "What is this?"
 *  opens it again. Closing marks it seen for the whole team, and for this tab session too, since a
 *  view-only login gets a 200 that stores nothing. */
export function useModuleIntro(k: ModuleKey, ready: boolean) {
  const [open, setOpen] = React.useState(false)
  const intros = useQuery({ queryKey: ['ss', 'intros'], queryFn: ssApi.intros.get, staleTime: 300_000, enabled: ready })
  React.useEffect(() => {
    if (!ready || intros.isLoading) return
    const force = new URLSearchParams(window.location.search).get('intro') === '1'
    const seen = intros.data?.modules?.[k]?.seen || !!sessionStorage.getItem(seenKey(k))
    // State review mode (?state=...) shows the state, not the intro; ?intro=1 still forces it.
    if (!force && new URLSearchParams(window.location.search).get('state')) return
    if (force || !seen) setOpen(true)
  }, [k, ready, intros.isLoading]) // eslint-disable-line react-hooks/exhaustive-deps
  const close = React.useCallback((v: boolean) => {
    setOpen(v)
    if (!v) { sessionStorage.setItem(seenKey(k), "1"); ssApi.intros.mark(k).catch(() => null) }
  }, [k])
  return { open, setOpen: close }
}

/** The first charge: a build price where the module has one, else the monthly credits. */
function firstCharge(k: ModuleKey, m?: SsModule) {
  const c = moduleInfo(k).cost[0]
  return /to build/.test(c) ? parseInt(c, 10) : m?.monthly_credits || 0
}

export function ModuleIntro({ moduleKey, module, overview, open, onOpenChange }: {
  moduleKey: ModuleKey; module?: SsModule; overview?: SsOverview; open: boolean; onOpenChange: (v: boolean) => void
}) {
  const info = moduleInfo(moduleKey)
  const copy = COPY[moduleKey]
  const ro = useReadOnly()
  const invalidate = useSsInvalidate()
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const off = module?.status === 'off' && !overview?.is_superadmin
  const charge = firstCharge(moduleKey, module)
  const notConnected = moduleKey === 'account' && !off && overview?.account?.state !== 'ready' && overview?.account?.state !== 'reading'

  const cta = ro ? 'Got it'
    : off ? (charge > 0 ? `Turn on, ${charge} credits` : 'Turn on')
    : notConnected ? 'Connect Instagram' : 'Start'

  const act = async () => {
    if (ro || !off) {
      onOpenChange(false)
      if (notConnected && !ro) requestAnimationFrame(() => {
        const i = document.querySelector<HTMLInputElement>('[data-ig-handle]')
        i?.scrollIntoView({ block: 'center', behavior: 'smooth' }); i?.focus({ preventScroll: true })
      })
      return
    }
    try { await ssApi.setModule(moduleKey, true) } catch (e) { handleSsError(e, setShort) }
    ssToast(`${info.title} is on`)
    onOpenChange(false)
    await invalidate()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onOpenAutoFocus={(e: Event) => e.preventDefault()} className={cn('ss ss-intro gap-0 overflow-hidden rounded-[28px] border-[var(--line)] bg-[var(--bg)] p-0 sm:max-w-[880px]', ssFont.variable)}>
        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="relative h-[200px] overflow-hidden bg-[var(--stage)] md:h-auto md:min-h-[460px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/ss/intro/${moduleKey}.webp`} alt={copy.alt} className="absolute inset-0 size-full object-cover" />
          </div>
          <div className="grid content-center gap-5 p-6 sm:p-9">
            <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[var(--mute)]">
              <span className="grid size-8 place-items-center rounded-[10px] bg-[var(--lime)] text-[#0d0f12]"><Icon name={info.icon} className="!size-[18px]" /></span>
              {info.title}
            </span>
            <DialogTitle className="text-[28px] font-extrabold leading-[1.08] tracking-[-0.02em] text-[var(--ink)] sm:text-[34px]">{copy.headline}</DialogTitle>
            <DialogDescription asChild>
              <div className="grid gap-2.5">
                {copy.lines.map((l) => <p key={l} className="text-[15px] leading-relaxed text-[var(--ink2)]">{l}</p>)}
              </div>
            </DialogDescription>
            <div className="flex flex-wrap gap-2">
              {info.cost.map((c, i) => <span key={c} className={cn('chip', i === 0 && /free/i.test(c) && 'l')}>{c}</span>)}
              {off && overview && <span className="chip">You have {overview.credits.balance} credits</span>}
            </div>
            {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ActionButton label={cta} busyLabel={off ? 'Turning on' : 'Opening'} doneLabel={off ? 'On' : 'Open'}
                icon={off ? 'check' : 'none'} resetAfter={0} onAction={act} />
              {!ro && cta !== 'Got it' && (
                <button type="button" onClick={() => onOpenChange(false)}
                  className="h-10 rounded-full px-4 text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Not now</button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** The small link in each module header. */
export function WhatIsThis({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--mute)] underline-offset-4 hover:text-[var(--ink)] hover:underline">
      What is this?
    </button>
  )
}
