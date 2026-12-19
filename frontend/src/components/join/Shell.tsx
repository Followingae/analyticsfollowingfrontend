'use client'

/** One question on the left, the pass on the right. Sign-up and the first steps after it share this. */
import * as React from 'react'
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ssFont } from '@/components/ss/ui'
import { cn } from '@/lib/utils'
import { Pass3D, type PassInfo } from './Pass3D'

export function Shell({ pass, step, of, view, aside, onBack, panel, children }: { pass: Pick<PassInfo, 'name' | 'brand'>; step: number; of: number; view: string; aside?: React.ReactNode; onBack?: () => void; panel?: React.ReactNode; children: React.ReactNode }) {
  const still = useReducedMotion()
  return (
    <div className={cn(ssFont.variable, 'ss grid min-h-[100dvh] overflow-x-clip !bg-[var(--bg)] lg:grid-cols-2')}>
      <div className="flex min-h-[100dvh] flex-col px-6 py-7 sm:px-12 lg:px-16">
        <header className="flex h-10 items-center justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/followinglogo.svg" alt="Following" className="h-5 w-auto dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/Following Logo Dark Mode.svg" alt="Following" className="hidden h-5 w-auto dark:block" />
          <span className="text-[14px] font-semibold text-[var(--mute)]">{aside}</span>
        </header>
        <main className="mx-auto flex w-full max-w-[520px] flex-1 items-center py-12 lg:mx-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={view} className="w-full" initial={still ? false : { opacity: 0, y: 26, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={still ? undefined : { opacity: 0, y: -18, filter: 'blur(6px)' }} transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}>{children}</motion.div>
          </AnimatePresence>
        </main>
        <footer className="flex h-11 items-center gap-5">
          {onBack && <button type="button" onClick={onBack} aria-label="Back" className="grid size-11 place-items-center rounded-full border border-[var(--line)] transition-colors hover:border-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeft className="size-[18px]" /></button>}
          <div className="flex flex-1 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={of} aria-valuenow={step} aria-label={`Step ${step} of ${of}`}>
            {Array.from({ length: of }, (_, i) => (
              <span key={i} className="h-1 max-w-16 flex-1 overflow-hidden rounded-full bg-[var(--line)]"><span className={cn('block h-full origin-left rounded-full bg-[var(--ink)] transition-transform duration-500', i < step ? 'scale-x-100' : 'scale-x-0')} /></span>))}
          </div>
        </footer>
      </div>
      <aside className="relative hidden p-4 pl-0 lg:block">
        <div className="sticky top-4 h-[calc(100dvh-2rem)] overflow-hidden rounded-[36px] bg-[#d7f25c]">{panel ?? <Pass3D {...pass} step={step} of={of} />}</div>
      </aside>
    </div>
  )
}

export const Title = ({ children }: { children: React.ReactNode }) =>
  <h1 className="disp m-0 text-[42px] font-bold leading-[1.02] tracking-[-.04em] sm:text-[56px]">{children}</h1>

export function Next({ busy, children = 'Continue', disabled }: { busy?: boolean; children?: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="submit" disabled={busy || disabled} className="group mt-9 inline-flex h-14 items-center gap-3 rounded-full bg-[var(--ink)] pl-7 pr-2 text-[16px] font-semibold text-[var(--bg)] transition-transform active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60">
      {children}<span className="grid size-10 place-items-center rounded-full bg-[#d7f25c] text-[#111] transition-transform duration-300 group-hover:translate-x-0.5">{busy ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5" strokeWidth={2} />}</span>
    </button>
  )
}

/** A single large answer on a line. */
export const Line = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label: string; prefix?: string; error?: string | null; end?: React.ReactNode }>(function Line({ label, prefix, error, end, id, ...p }, ref) {
  return (
    <div className="mt-10">
      <div className={cn('flex items-center border-b-2 transition-colors focus-within:border-[var(--ink)]', error ? 'border-[#c23b2e]' : 'border-[var(--line)]')}>
        {prefix && <span className="text-[28px] font-semibold text-[var(--mute)] sm:text-[34px]">{prefix}</span>}
        <input ref={ref} id={id} aria-label={label} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...p}
          className="h-16 w-full min-w-0 bg-transparent text-[28px] font-semibold tracking-[-.025em] text-[var(--ink)] outline-none placeholder:text-[var(--mute)]/50 sm:text-[34px]" />
        {end}
      </div>
      {error && <p id={`${id}-e`} role="alert" className="m-0 mt-3 text-[15px] font-semibold text-[#c23b2e]">{error}</p>}
    </div>
  )
})
