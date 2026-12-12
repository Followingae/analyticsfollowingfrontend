'use client'

/**
 * The live side of /planner/new: the plan taking shape as the brand answers. Their own top posts,
 * the key dates on a mini calendar, the week's rhythm, and what we have learned so far.
 */
import * as React from 'react'
import dynamic from 'next/dynamic'
import { cn } from '@/lib/utils'
import { parse, ymd, MONTHS, FORMAT_LABEL, FORMAT_PLURAL, type Format, type Setup, type SetupDefaults } from '@/services/ssPlanner'
import { CreditCost } from '../../credits'
import { FormatDot } from './bits'

/** MetalForge capsules/learning (public/mfc/learning-capsule.js), client only. */
const Learning = dynamic(() => import('../../mf/MfElement').then((m) => {
  const C = ({ word }: { word: string }) => <m.MfElement tag="learning-capsule" lib="learning-capsule" attrs={{ word }} className="block h-9 w-[150px]" />
  C.displayName = 'LearningCapsule'
  return C
}), { ssr: false })

const FORMATS: Format[] = ['reel', 'carousel', 'post', 'story']
const GOAL: Record<string, string> = { awareness: 'Awareness', launches: 'Launches', footfall: 'Footfall', sales: 'Sales', community: 'Community' }

export function SetupPreview({ s, d, step, cost, end }: { s: Setup; d?: SetupDefaults; step: number; cost: number; end?: string }) {
  const w = d?.what_worked
  const posts = (w?.top_posts || []).filter((p) => s.brief.worked.length === 0 || s.brief.worked.includes(p.shortcode)).slice(0, 4)
  const months = s.period === 'month' ? 1 : s.period === 'quarter' ? 3 : 12
  const sd = parse(s.start)
  const ms = Array.from({ length: Math.min(months, 3) }, (_, k) => new Date(sd.getFullYear(), sd.getMonth() + k, 1))
  const perWeek = FORMATS.reduce((a, f) => a + (s.cadence[f] ?? 0), 0)
  const facts: [string, string][] = []
  if (s.goals.length) facts.push(['Goals', s.goals.map((g) => GOAL[g]).join(' and ')])
  if (s.brief.products || s.brief.launches) facts.push(['Selling', [s.brief.products, s.brief.launches].filter(Boolean).join('; ')])
  if (s.brief.offers) facts.push(['Offers', s.brief.offers])
  if (s.brief.audience || s.brief.countries.length) facts.push(['For', [s.brief.audience, s.brief.countries.join(', ')].filter(Boolean).join(', in ')])
  if (s.voice.tones.length) facts.push(['Voice', `${s.voice.tones.join(', ')}; ${s.voice.languages}`])
  if (s.voice.never_say) facts.push(['Avoid', s.voice.never_say])
  if (w?.lifts?.length) facts.push(['Lifts reach', w.lifts.slice(0, 2).map((l) => `${l.label} ${l.lift_pct > 0 ? '+' : ''}${l.lift_pct}%`).join(', ')])

  return (
    <aside aria-label="Your plan so far" className="grid content-start gap-4 xl:sticky xl:top-6">
      <section className="card grid gap-4 overflow-hidden p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="grid">
            <span className="text-[12px] font-semibold text-[var(--mute)]">Your plan so far</span>
            <b className="disp text-[20px] font-extrabold leading-tight">{parse(s.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}{end ? ` to ${parse(end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</b>
          </div>
          <Learning word={step < 8 ? 'Learning' : 'Ready'} />
        </div>

        {/* mini calendar: months of the plan, key dates marked */}
        <div className={cn('grid gap-3', ms.length > 1 && 'sm:grid-cols-3 xl:grid-cols-3')}>
          {ms.map((m) => {
            const first = ymd(m); const pad = (m.getDay() + 6) % 7
            const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
            return (
              <div key={first} className="grid content-start gap-1.5">
                <span className="text-[12px] font-bold">{MONTHS[m.getMonth()].slice(0, 3)}</span>
                <div className="grid grid-cols-7 gap-[3px]">
                  {Array.from({ length: pad }, (_, k) => <span key={'p' + k} />)}
                  {Array.from({ length: days }, (_, k) => {
                    const dt = ymd(new Date(m.getFullYear(), m.getMonth(), k + 1))
                    const kd = s.key_dates.find((x) => x.date === dt)
                    return <span key={dt} title={kd ? `${kd.name}, ${dt}` : undefined}
                      className={cn('aspect-square rounded-[3px] transition-colors duration-300', kd ? 'bg-[var(--ink)]' : 'bg-[var(--stage)]', kd?.own && 'ring-2 ring-[var(--lime)] ring-offset-1 ring-offset-[var(--bg)]')} />
                  })}
                </div>
              </div>
            )
          })}
        </div>
        {s.key_dates.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {s.key_dates.slice(0, 6).map((k) => <li key={k.date + k.name} className="rounded-full bg-[var(--stage)] px-2.5 py-1 text-[12px] font-semibold">{k.name} <span className="font-medium text-[var(--mute)]">{parse(k.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></li>)}
            {s.key_dates.length > 6 && <li className="px-1 py-1 text-[12px] font-semibold text-[var(--mute)]">+{s.key_dates.length - 6} more</li>}
          </ul>
        )}

        {/* a week's rhythm */}
        <div className="grid gap-2">
          <span className="text-[12px] font-semibold text-[var(--mute)]">{perWeek} posts a week</span>
          <div className="flex h-3 overflow-hidden rounded-full bg-[var(--stage)]">
            {FORMATS.map((f) => (s.cadence[f] ?? 0) > 0 && <span key={f} title={`${s.cadence[f]} ${FORMAT_PLURAL[f]}`} className="h-full transition-all duration-500" style={{ width: `${((s.cadence[f] ?? 0) / Math.max(perWeek, 1)) * 100}%`, background: `var(--${f === 'carousel' ? 'car' : f})` }} />)}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] font-semibold">
            {FORMATS.map((f) => <span key={f} className="inline-flex items-center gap-1.5"><FormatDot type={f} />{s.cadence[f] ?? 0} {FORMAT_LABEL[f].toLowerCase()}</span>)}
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="card grid gap-3 p-5">
          <span className="text-[12px] font-semibold text-[var(--mute)]">{s.brief.worked.length ? 'More like these' : 'Your best posts'}</span>
          <div className="grid grid-cols-4 gap-2">
            {posts.map((p) => (
              <figure key={p.shortcode} className="grid gap-1">
                <span className="relative block aspect-square overflow-hidden rounded-[10px]" style={{ background: `var(--${p.type === 'carousel' ? 'car' : p.type})` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.thumb && <img src={p.thumb} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />}
                </span>
                {p.er_pct != null && <figcaption className="text-[11px] font-semibold tabular-nums">{p.er_pct.toFixed(1)}%</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="card grid gap-3 p-5">
        <span className="text-[12px] font-semibold text-[var(--mute)]">What we know</span>
        {facts.length ? (
          <dl className="grid gap-2">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[84px_1fr] gap-2 text-[13px] animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
                <dt className="font-semibold text-[var(--mute)]">{k}</dt><dd className="line-clamp-2">{v}</dd>
              </div>
            ))}
          </dl>
        ) : <p className="text-[13px] text-[var(--mute)]">Answer a step and it shows up here.</p>}
        <CreditCost n={cost} note="charged when the plan is ready" size="sm" className="w-fit" />
      </section>
    </aside>
  )
}
