'use client'

/** "What do you need?" Each answer opens to show what is inside it before anybody commits. */
import * as React from 'react'
import { ArrowRight, Check, Loader2 } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { StartNeed } from '@/services/ssApi'
import { CardCarousel } from '@/components/ss/mf'
import { cn } from '@/lib/utils'
import { ROUTES } from './routes'

const ORDER: StartNeed[] = ['self', 'campaign', 'creator']
const TOOL_CARDS = ['account', 'mentions', 'competitors', 'planner', 'match', 'briefs'].map((k) => `/join/tool-${k}.webp`)

export function Need({ busy, open, onOpen, onPick }: { busy?: StartNeed | null; open: StartNeed; onOpen: (n: StartNeed) => void; onPick: (n: StartNeed) => void }) {
  const still = useReducedMotion()
  return (
    <div className="mt-8 grid">
      {ORDER.map((key) => {
        const r = ROUTES[key], on = open === key
        return (
          <div key={key} className="border-t border-[var(--line)] last:border-b">
            <button type="button" aria-expanded={on} aria-controls={`need-${key}`} onClick={() => onOpen(key)}
              className="flex w-full items-center gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className={cn('grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-300', on ? 'bg-[#d7f25c] text-[#111]' : 'bg-[var(--stage)]')}><r.icon className="size-5" strokeWidth={1.8} /></span>
              <span className="min-w-0 flex-1"><b className="disp block text-[21px] font-bold tracking-[-.025em]">{r.title}</b><span className="block text-[15px] text-[var(--mute)]">{r.line}</span></span>
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div id={`need-${key}`} initial={still ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={still ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.34, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
                  <div className="pb-6 pl-[60px]">
                    <ul className="m-0 grid list-none grid-cols-1 gap-x-5 gap-y-2.5 p-0 min-[420px]:grid-cols-2">
                      {r.inside.map((x) => <li key={x} className="flex items-center gap-2.5 text-[15px] font-semibold"><Check className="size-4 shrink-0" strokeWidth={2.4} />{x}</li>)}
                    </ul>
                    <button type="button" disabled={!!busy} onClick={() => onPick(key)}
                      className="group mt-6 inline-flex h-12 items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-1.5 text-[15px] font-semibold text-[var(--bg)] transition-transform active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60">
                      {r.cta}<span className="grid size-9 place-items-center rounded-full bg-[#d7f25c] text-[#111] transition-transform duration-300 group-hover:translate-x-0.5">{busy === key ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" strokeWidth={2} />}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

/** The panel beside the question: the six tools turning on a drum, or the team at work. */
export function NeedPanel({ open }: { open: StartNeed }) {
  const still = useReducedMotion()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={open} className="absolute inset-0" initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={still ? undefined : { opacity: 0 }} transition={{ duration: 0.3 }}>
        {open === 'self'
          ? <CardCarousel images={TOOL_CARDS} tune={{ effect: 'drum', bg: '#d7f25c', autoplay: '2.2' }} />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={open === 'campaign' ? '/join/managed.webp' : '/join/match.webp'} alt={open === 'campaign' ? 'One of our team filming with a chef' : 'A creator setting up her phone to film'} className={cn('size-full object-cover', open === 'creator' && 'object-[28%_center]')} />}
      </motion.div>
    </AnimatePresence>
  )
}
