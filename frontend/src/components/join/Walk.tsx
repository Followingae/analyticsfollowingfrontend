'use client'

/**
 * What the chosen route does for a marketing team, shown before any price.
 * One screen: the stops on the left, the tool working on the right. It plays by itself until somebody picks a stop.
 */
import * as React from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { DarkroomCard } from '@/components/ss/mf'
import { ssFont } from '@/components/ss/ui'
import { cn } from '@/lib/utils'
import { Live } from './Live'
import { STOPS, type Stop } from './routes'

const MS = 7500
const PRINTS = ['/join/p5.webp', '/join/p1.webp', '/join/p9.webp', '/join/p8.webp']

export function Walk({ route, handle, aside, onBack, onNext }: { route: 'self' | 'campaign'; handle: string; aside?: React.ReactNode; onBack: () => void; onNext: () => void }) {
  const still = useReducedMotion()
  const stops = STOPS[route]
  const [i, setI] = React.useState(0)
  const [auto, setAuto] = React.useState(true)
  // Beside the list on a wide screen, inside the open stop on a phone, where nothing moves by itself.
  const [wide, setWide] = React.useState(true)
  React.useEffect(() => {
    const m = window.matchMedia('(min-width: 1024px)')
    const on = () => setWide(m.matches)
    on(); m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  const playing = auto && wide && !still
  React.useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => setI((v) => (v + 1) % stops.length), MS)
    return () => clearTimeout(t)
  }, [i, playing, stops.length])
  const s = stops[i]
  const who = handle ? `@${handle}` : 'your brand'
  return (
    <div className={cn(ssFont.variable, 'ss grid min-h-[100dvh] overflow-x-clip !bg-[var(--bg)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]')}>
      <div className="flex min-h-0 flex-col px-6 py-7 sm:px-12 lg:min-h-[100dvh] lg:px-16">
        <header className="flex h-10 items-center justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/followinglogo.svg" alt="Following" className="h-5 w-auto dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/Following Logo Dark Mode.svg" alt="Following" className="hidden h-5 w-auto dark:block" />
          <span className="text-[14px] font-semibold text-[var(--mute)]">{aside}</span>
        </header>
        <main className="flex w-full max-w-[540px] flex-1 flex-col justify-center py-8">
          <h1 className="disp m-0 text-[36px] font-bold leading-[1.03] tracking-[-.04em] sm:text-[46px]">
            {route === 'self' ? <>What your team gets for <span className="break-words">{who}</span></> : <>How we run a campaign for <span className="break-words">{who}</span></>}
          </h1>
          <ol className="m-0 mt-7 list-none p-0">
            {stops.map((x, n) => {
              const on = n === i
              return (
                <li key={x.title} className="relative border-t border-[var(--line)]">
                  {on && <span aria-hidden className={cn('absolute inset-x-0 -top-px h-0.5 origin-left bg-[var(--ink)]', playing && 'walk-run')} />}
                  <button type="button" aria-expanded={on} onClick={() => { setAuto(false); setI(n) }} className="flex w-full items-baseline justify-between gap-4 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className={cn('disp text-[19px] font-bold tracking-[-.02em] transition-colors', !on && 'text-[var(--mute)]')}>{x.title}</span>
                    <span className="shrink-0 text-[13px] font-semibold text-[var(--mute)]">{x.when}</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && <motion.div className="overflow-hidden text-[16px] leading-relaxed text-[var(--mute)]" initial={still ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={still ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.34, ease: [0.2, 0.8, 0.2, 1] }}><p className="m-0 pb-4 pr-6">{x.value}</p>
                      {!wide && <div className="relative mb-5 h-[510px] overflow-hidden rounded-[28px] bg-[#d7f25c]"><Stage s={x} still={!!still} /></div>}</motion.div>}
                  </AnimatePresence>
                </li>
              )
            })}
          </ol>
        </main>
        <footer className="sticky bottom-0 -mx-6 flex items-center gap-4 bg-[var(--bg)] px-6 py-4 sm:-mx-12 sm:px-12 lg:static lg:mx-0 lg:px-0 lg:py-0">
          <button type="button" onClick={onBack} aria-label="Back" className="grid size-12 shrink-0 place-items-center rounded-full border border-[var(--line)] transition-colors hover:border-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeft className="size-[18px]" /></button>
          <button type="button" onClick={onNext} className="group inline-flex h-14 items-center gap-3 rounded-full bg-[var(--ink)] pl-7 pr-2 text-[16px] font-semibold text-[var(--bg)] transition-transform active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            {route === 'self' ? 'See the plans' : 'Tell us the goal'}<span className="grid size-10 place-items-center rounded-full bg-[#d7f25c] text-[#111] transition-transform duration-300 group-hover:translate-x-0.5"><ArrowRight className="size-5" strokeWidth={2} /></span>
          </button>
        </footer>
      </div>
      <aside className="hidden p-4 pl-0 lg:block"><div className="sticky top-4 h-[calc(100dvh-2rem)] overflow-hidden rounded-[36px] bg-[#d7f25c]">{wide && <Stage s={s} still={!!still} />}</div></aside>
      <style>{'@keyframes walk-run{from{transform:scaleX(0)}}.walk-run{animation:walk-run ' + MS + 'ms linear}'}</style>
    </div>
  )
}

function Stage({ s, still }: { s: Stop; still: boolean }) {
  return (
    <AnimatePresence initial={false}>
      <motion.div key={s.title} className="absolute inset-0" initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={still ? undefined : { opacity: 0 }} transition={{ duration: 0.5 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/join/${s.photo}.webp`} alt="" className="absolute inset-0 size-full object-cover object-left" />
        <motion.div className="absolute inset-0 m-auto h-[min(480px,calc(100%-2rem))] w-[min(430px,calc(100%-2rem))] overflow-hidden rounded-[24px] bg-[#f4f4f1] text-[#0d0f12] shadow-[0_30px_80px_-24px_rgba(0,0,0,.5)]"
          initial={still ? false : { y: 36, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}>
          {s.prints ? <div className="grid size-full place-items-center max-lg:[zoom:.78]"><DarkroomCard images={PRINTS} /></div> : s.live && <Live moduleKey={s.live} />}
        </motion.div>
        <p className="absolute bottom-6 left-6 m-0 hidden rounded-full bg-[#111]/75 px-3.5 py-1.5 text-[13px] font-semibold text-white lg:block">Example data</p>
      </motion.div>
    </AnimatePresence>
  )
}
