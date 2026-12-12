'use client'

/**
 * /planner/new: set up a plan one step per screen, then watch it being drafted (agent waypoints
 * on the left, the calendar filling post by post on the right), then open it.
 */
import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Footprints, Heart, Megaphone, Plus, Rocket, ShoppingBag, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { depthApi, followJob, type Job } from '@/services/ssDepth'
import {
  plannerApi, addDays, fmtShort, parse, weekStart, ymd, DAYS, MONTHS, FORMAT_LABEL, FORMAT_PLURAL,
  EMPTY_BRIEF, type Brief, type DraftPartial, type Format, type Goal, type Period, type PlanJobResult, type Setup, type WhatWorked,
} from '@/services/ssPlanner'
import { Instagram } from 'lucide-react'
import Link from 'next/link'
import { SsCreditsError, fixturesOn } from '@/services/ssApi'
import { ActionButton, AgentWaypoints, HoldToConfirm, Segmented, ssToast, type WaypointsApi } from '../../mf'
import { CreditsShort, useSsInvalidate } from '../../ui'
import { Crumbs } from '../../depth/kit'
import { useNarrow } from '../../depth/charts'
import { FormatDot } from './bits'
import { SetupPreview } from './SetupPreview'
import { CreditCost } from '../../credits'

const STEPS = ['Period', 'Goals', 'What you sell', 'Offers', 'Audience', 'Key dates', 'Formats', 'Brand voice', 'What worked', 'Creators', 'Review'] as const
const GOAL_INFO: Record<Goal, { icon: typeof Rocket; label: string; line: string }> = {
  awareness: { icon: Megaphone, label: 'Awareness', line: 'More people seeing the brand' },
  launches: { icon: Rocket, label: 'Launches', line: 'New products and menus' },
  footfall: { icon: Footprints, label: 'Footfall', line: 'Visits to your branches' },
  sales: { icon: ShoppingBag, label: 'Sales', line: 'Orders on the app and site' },
  community: { icon: Heart, label: 'Community', line: 'Comments, shares, regulars' },
}
const FORMATS: Format[] = ['reel', 'carousel', 'post', 'story']
const LANGS = ['English', 'Arabic', 'Both']

/** The next six month starts, for the start picker. */
function monthStarts() {
  const out: string[] = []
  const d = new Date(2026, 11, 11)
  for (let k = 0; k < 6; k++) { const m = new Date(d.getFullYear(), d.getMonth() + k + (k === 0 && d.getDate() > 1 ? 1 : 0), 1); out.push(`${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}-01`) }
  return [...new Set(out)]
}

export function PlannerNew() {
  const q = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search)
  const [step, setStep] = React.useState(() => Math.max(0, STEPS.indexOf((q.get('step') || 'Period') as typeof STEPS[number])))
  const [s, setS] = React.useState<Setup>(() => ({
    period: 'quarter', start: monthStarts()[0], goals: ['awareness', 'sales'], key_dates: [],
    cadence: { reel: 3, carousel: 1, post: 1, story: 3 },
    voice: { tones: ['Warm'], languages: 'Both', must_say: '', never_say: '', products: '' },
    collab_slots: 2, creator_ids: [], brief: { ...EMPTY_BRIEF },
  }))
  /* Arrived from a report driver or a post: the plan is built around it. */
  const [why, setWhy] = React.useState(() => q.get('why') || (q.get('like') ? 'Your post that did best' : ''))
  React.useEffect(() => { setS((x) => ({ ...x, voice: { ...x.voice, inspiration: why ? (q.get('like') ? `More posts like ${q.get('like')}: ${why}` : why) : undefined } })) }, [why]) // eslint-disable-line react-hooks/exhaustive-deps
  const [jobId, setJobId] = React.useState<string | null>(null)
  const [maxStep, setMaxStep] = React.useState(0)
  React.useEffect(() => setMaxStep((m) => Math.max(m, step)), [step])
  const defaults = useQuery({ queryKey: ['ss', 'planner', 'defaults', s.period, s.start], queryFn: () => plannerApi.defaults(s.period, s.start), staleTime: 300_000 })
  /* Key dates start ticked once they load for the chosen window. */
  const seeded = React.useRef('')
  React.useEffect(() => {
    const d = defaults.data; if (!d) return
    const k = `${s.period}|${s.start}`; if (seeded.current === k) return
    const first = !seeded.current
    seeded.current = k
    const w = d.what_worked
    const topFmt = w?.formats.slice().sort((a, b) => (b.avg_er ?? 0) - (a.avg_er ?? 0))[0]?.type
    setS((x) => ({ ...x, key_dates: [...d.key_dates.map((kd) => ({ date: kd.date, name: kd.name })), ...x.key_dates.filter((kd) => kd.own)],
                   cadence: first ? { ...d.cadence_best } : x.cadence,
                   brief: first && w ? { ...x.brief, worked: w.top_posts.slice(0, 3).map((p) => p.shortcode), worked_formats: topFmt ? [topFmt] : [] } : x.brief }))
  }, [defaults.data, s.period, s.start])
  const start = async () => {
    const r = await plannerApi.start(s)
    setJobId(r.job_id)
  }
  /* Dev only: ?go=1 starts the run straight away, so the live drafting can be screenshotted. */
  React.useEffect(() => { if (fixturesOn() && q.get('go') === '1' && !jobId) void start() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (jobId) return <Generating jobId={jobId} setup={s} />
  if (defaults.data?.connected === false || q.get('state') === 'no-instagram') return <NotConnected />
  const cost = defaults.data?.costs?.[s.period] ?? { month: 40, quarter: 100, year: 300 }[s.period]
  const last = step === STEPS.length - 1
  return (
    <div className="grid w-full gap-5">
      <Crumbs items={[{ label: 'Content Planner', href: '/planner' }, { label: 'New plan' }]} />
      {(why || q.get('slots') === 'best') && (
        <div className="flex flex-wrap items-center gap-2 rounded-[22px] bg-[var(--lime)] p-4 text-[#0d0f12]">
          <span className="text-[13px] font-semibold">Built around</span>
          {why && <span className="inline-flex items-center gap-1.5 rounded-full bg-white py-1 pl-3 pr-1 text-[13px] font-semibold">{why}<button type="button" aria-label="Drop this" onClick={() => setWhy('')} className="grid size-6 place-items-center rounded-full hover:bg-black/10">&times;</button></span>}
          {q.get('slots') === 'best' && <span className="rounded-full bg-white px-3 py-1 text-[13px] font-semibold">Your best times to post</span>}
        </div>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)_400px]">
        {/* the step rail: every question, where you are, jump back to any answered one */}
        <nav aria-label="Steps" className="hidden lg:block lg:sticky lg:top-6">
          <ol className="grid gap-0.5">
            {STEPS.map((l, n) => (
              <li key={l}>
                <button type="button" onClick={() => n <= maxStep && setStep(n)} disabled={n > maxStep} aria-current={n === step ? 'step' : undefined}
                  className={cn('flex h-10 w-full items-center gap-3 rounded-full px-3 text-left text-[14px] font-semibold transition-colors',
                    n === step ? 'bg-[var(--ink)] text-[var(--bg)]' : n <= maxStep ? 'text-[var(--ink)] hover:bg-[var(--stage)]' : 'cursor-default text-[var(--mute)]')}>
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-[11px] tabular-nums',
                    n === step ? 'bg-[var(--lime)] text-[#0d0f12]' : n < maxStep || (n < step) ? 'bg-[var(--ink)] text-[var(--bg)]' : 'border border-[var(--line2)] text-[var(--mute)]')}>
                    {n < step ? <Check className="size-3.5" strokeWidth={2.6} /> : n + 1}</span>
                  {l}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="grid min-w-0 gap-5">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <span className="text-[13px] font-semibold text-[var(--mute)]">Step {step + 1} of {STEPS.length}: {STEPS[step]}</span>
            <CreditCost n={cost} size="sm" />
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--line)] lg:hidden"><div className="h-full rounded-full bg-[var(--ink)] transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
          <section key={step} className="card grid min-h-[560px] content-start gap-6 p-5 sm:p-8 animate-in fade-in slide-in-from-right-3 duration-300 motion-reduce:animate-none">
            {step === 0 && <StepPeriod s={s} setS={setS} cost={cost} end={defaults.data?.end} dates={defaults.data?.key_dates ?? []} />}
            {step === 1 && <StepGoals s={s} setS={setS} />}
            {step === 2 && <StepSell s={s} setS={setS} themes={defaults.data?.what_worked?.themes ?? []} />}
            {step === 3 && <StepOffers s={s} setS={setS} />}
            {step === 4 && <StepAudience s={s} setS={setS} />}
            {step === 5 && <StepDates s={s} setS={setS} loading={defaults.isLoading} />}
            {step === 6 && <StepFormats s={s} setS={setS} bestLine={defaults.data?.best_line ?? null} best={defaults.data?.cadence_best} />}
            {step === 7 && <StepVoice s={s} setS={setS} tones={defaults.data?.tones ?? []} />}
            {step === 8 && <StepWorked s={s} setS={setS} w={defaults.data?.what_worked ?? null} loading={defaults.isLoading} />}
            {step === 9 && <StepCreators s={s} setS={setS} />}
            {step === 10 && <StepReview s={s} cost={cost} end={defaults.data?.end} onStart={start} />}
          </section>
          <footer className="flex items-center justify-between gap-3">
            {step > 0 ? <button type="button" onClick={() => setStep((n) => Math.max(0, n - 1))}
              className="h-11 rounded-full px-4 text-[14px] font-semibold text-[var(--ink2)] hover:text-[var(--ink)]">Back</button> : <span />}
            {!last && <ActionButton label={`Next: ${STEPS[step + 1]}`} busyLabel="Next" doneLabel="Next" resetAfter={0.2}
              onAction={() => { if (step === 1 && !s.goals.length) { ssToast('Pick at least one goal'); return } setStep((n) => Math.min(STEPS.length - 1, n + 1)) }} />}
          </footer>
        </div>

        <div className="lg:col-span-2 xl:col-span-1"><SetupPreview s={s} d={defaults.data} step={step} cost={cost} end={defaults.data?.end} /></div>
      </div>
    </div>
  )
}

type StepProps = { s: Setup; setS: React.Dispatch<React.SetStateAction<Setup>> }
function Head({ title, line }: { title: string; line: string }) {
  return (
    <div className="grid gap-1.5">
      <h1 className="disp text-[26px] font-extrabold leading-tight sm:text-[32px]">{title}</h1>
      <p className="max-w-xl text-[14px] text-[var(--mute)]">{line}</p>
    </div>
  )
}
const fmtLong = (d: string) => parse(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function StepPeriod({ s, setS, cost, end, dates }: StepProps & { cost: number; end?: string; dates: { date: string; name: string }[] }) {
  const sd = parse(s.start)
  const months = Array.from({ length: 12 }, (_, k) => new Date(sd.getFullYear(), sd.getMonth() + k, 1))
  return (
    <>
      <Head title="How far ahead should we plan?" line="A month to try it, a quarter to see a pattern, a year to plan around every key date." />
      <Segmented options={['Month', 'Quarter', 'Year']} value={s.period[0].toUpperCase() + s.period.slice(1)} onChange={(v: string) => setS((x) => ({ ...x, period: v.toLowerCase() as Period }))} />
      <div className="grid gap-2">
        <span className="text-[13px] font-semibold text-[var(--mute)]">Starting</span>
        <div className="flex flex-wrap gap-2">
          {monthStarts().map((m) => (
            <button key={m} type="button" onClick={() => setS((x) => ({ ...x, start: m }))}
              className={cn('h-11 rounded-full border px-4 text-[14px] font-semibold transition-colors', s.start === m ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] hover:border-[var(--ink)]')}>
              {MONTHS[parse(m).getMonth()].slice(0, 3)} {parse(m).getFullYear()}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12" aria-hidden="true">
        {months.map((m) => {
          const key = ymd(m); const inside = !end || key <= end
          const kd = dates.filter((d) => d.date.slice(0, 7) === key.slice(0, 7))
          return (
            <div key={key} className={cn('grid h-[74px] content-between rounded-[12px] p-2 transition-colors duration-300', inside ? 'bg-[var(--ink)] text-[var(--bg)]' : 'bg-[var(--stage)] text-[var(--mute)]')}>
              <span className="text-[12px] font-bold">{MONTHS[m.getMonth()].slice(0, 3)}</span>
              <span className="flex flex-wrap gap-1">{kd.map((d) => <span key={d.date} title={d.name} className="size-2 rounded-full bg-[var(--lime)]" />)}</span>
            </div>
          )
        })}
      </div>
      <div className="stage flex flex-wrap items-end justify-between gap-4 p-5">
        <div className="grid gap-1">
          <span className="text-[13px] font-semibold text-[var(--mute)]">Your plan</span>
          <b className="disp text-[22px] font-extrabold">{fmtLong(s.start)}{end ? ` to ${fmtLong(end)}` : ''}</b>
        </div>
        <CreditCost n={cost} note="charged when the plan is ready" />
      </div>
    </>
  )
}

function StepGoals({ s, setS }: StepProps) {
  const toggle = (g: Goal) => setS((x) => ({ ...x, goals: x.goals.includes(g) ? x.goals.filter((y) => y !== g) : x.goals.length >= 2 ? [x.goals[1], g] : [...x.goals, g] }))
  return (
    <>
      <Head title="What should these posts do?" line="Pick up to two. We lean the formats, hours and captions towards them." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(Object.keys(GOAL_INFO) as Goal[]).map((g) => {
          const on = s.goals.includes(g); const I = GOAL_INFO[g].icon
          return (
            <button key={g} type="button" aria-pressed={on} onClick={() => toggle(g)}
              className={cn('relative grid gap-3 rounded-[22px] border p-5 text-left transition-all', on ? 'border-[var(--ink)] bg-[var(--lime)] text-[#111]' : 'border-[var(--line)] hover:border-[var(--ink)]')}>
              <span className={cn('inline-flex size-10 items-center justify-center rounded-full', on ? 'bg-[#111] text-[var(--lime)]' : 'bg-[var(--stage)]')}><I className="size-[18px]" strokeWidth={1.9} /></span>
              <span><b className="block text-[16px]">{GOAL_INFO[g].label}</b><span className={cn('text-[13px]', on ? 'text-[#3a3f47]' : 'text-[var(--mute)]')}>{GOAL_INFO[g].line}</span></span>
              {on && <Check className="absolute right-4 top-4 size-5" strokeWidth={2.4} />}
            </button>
          )
        })}
      </div>
      <p className="text-[13px] text-[var(--mute)]">{s.goals.length}/2 picked</p>
    </>
  )
}

function StepDates({ s, setS, loading }: StepProps & { loading: boolean }) {
  const { data } = useQuery({ queryKey: ['ss', 'planner', 'kd-all', s.start], queryFn: () => plannerApi.keyDates(s.start, addDays(s.start, 365)), staleTime: 300_000 })
  const [d, setD] = React.useState(''); const [n, setN] = React.useState('')
  const inPlan = (data?.items || []).filter((k) => s.key_dates.some((x) => x.date === k.date) || true)
  const on = (date: string) => s.key_dates.some((x) => x.date === date)
  const toggle = (date: string, name: string) => setS((x) => ({ ...x, key_dates: on(date) ? x.key_dates.filter((y) => y.date !== date) : [...x.key_dates, { date, name }] }))
  const own = s.key_dates.filter((k) => k.own)
  return (
    <>
      <Head title="Which moments matter?" line="UAE dates in your period are already ticked. Add your own launches and events; we build posts around them." />
      {loading ? <div className="h-24 animate-pulse rounded-2xl bg-[var(--stage)]" /> : (
        <div className="flex flex-wrap gap-2">
          {inPlan.slice(0, 12).map((k) => (
            <button key={k.date} type="button" aria-pressed={on(k.date)} onClick={() => toggle(k.date, k.name)}
              className={cn('inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors',
                            on(k.date) ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] text-[var(--mute)] hover:border-[var(--ink)]')}>
              {on(k.date) ? <Check className="size-4" strokeWidth={2.4} /> : <Plus className="size-4" strokeWidth={2.2} />}
              {k.name}<span className="font-medium">{fmtShort(k.date)}{k.approx ? ', approx' : ''}</span>
            </button>
          ))}
        </div>
      )}
      <div className="stage grid gap-3 p-4">
        <span className="text-[13px] font-semibold">Your own dates</span>
        {own.map((k) => (
          <div key={k.date + k.name} className="flex items-center justify-between rounded-xl bg-[var(--bg)] px-3 py-2 text-[14px]">
            <span><b>{k.name}</b> <span className="text-[var(--mute)]">{fmtShort(k.date)}</span></span>
            <button type="button" aria-label={`Remove ${k.name}`} onClick={() => setS((x) => ({ ...x, key_dates: x.key_dates.filter((y) => y !== k) }))}><X className="size-4" /></button>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <input type="date" value={d} onChange={(e) => setD(e.target.value)} className="h-11 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[14px]" aria-label="Date" />
          <input value={n} onChange={(e) => setN(e.target.value)} placeholder="Launch of the new menu" className="h-11 min-w-0 flex-1 rounded-full border border-[var(--line2)] bg-[var(--bg)] px-4 text-[14px] placeholder:text-[var(--mute)]" aria-label="Name" />
          <button type="button" disabled={!d || !n.trim()} onClick={() => { setS((x) => ({ ...x, key_dates: [...x.key_dates, { date: d, name: n.trim(), own: true }] })); setD(''); setN('') }}
            className="h-11 rounded-full bg-[var(--ink)] px-5 text-[14px] font-semibold text-[var(--bg)] disabled:bg-[var(--line2)] disabled:text-[var(--ink2)]">Add</button>
        </div>
      </div>
    </>
  )
}

function StepFormats({ s, setS, bestLine, best }: StepProps & { bestLine: string | null; best?: Record<Format, number> }) {
  const total = FORMATS.reduce((a, f) => a + (s.cadence[f] ?? 0), 0)
  return (
    <>
      <Head title="How often, in which formats?" line="Prefilled from what works on your account. Move a slider to change it." />
      {bestLine && <span className="chip l w-fit">{bestLine}</span>}
      <div className="grid gap-4">
        {FORMATS.map((f) => (
          <div key={f} className="grid grid-cols-[110px_minmax(0,1fr)_92px] items-center gap-4">
            <span className="flex items-center gap-2 text-[15px] font-semibold"><FormatDot type={f} />{FORMAT_PLURAL[f]}</span>
            <Segmented options={['0', '1', '2', '3', '4', '5', '6', '7']} value={String(s.cadence[f] ?? 0)} onChange={(v: string) => setS((x) => ({ ...x, cadence: { ...x.cadence, [f]: Number(v) } }))} />
            <span className="text-right text-[14px] tabular-nums"><b className="text-[18px]">{s.cadence[f] ?? 0}</b> a week{best && best[f] === (s.cadence[f] ?? 0) ? <span className="block text-[11px] text-[var(--mute)]">your usual</span> : null}</span>
          </div>
        ))}
      </div>
      <p className="stage p-4 text-[14px]"><b>{total} posts a week</b> <span className="text-[var(--mute)]">({total - (s.cadence.story ?? 0)} on the feed, {s.cadence.story ?? 0} stories)</span></p>
    </>
  )
}

function StepVoice({ s, setS, tones }: StepProps & { tones: string[] }) {
  const v = s.voice
  const set = (k: keyof Setup['voice'], val: string | string[]) => setS((x) => ({ ...x, voice: { ...x.voice, [k]: val } }))
  const field = 'w-full rounded-2xl border border-[var(--line2)] bg-[var(--bg)] px-4 py-3 text-[14px] placeholder:text-[var(--mute)]'
  return (
    <>
      <Head title="How does your brand sound?" line="We write every caption in this voice and keep to your rules." />
      <div className="grid gap-2">
        <span className="text-[13px] font-semibold text-[var(--mute)]">Tone, pick a few</span>
        <div className="flex flex-wrap gap-2">
          {tones.map((t) => {
            const on = v.tones.includes(t)
            return <button key={t} type="button" aria-pressed={on} onClick={() => set('tones', on ? v.tones.filter((x) => x !== t) : [...v.tones, t])}
              className={cn('h-10 rounded-full border px-4 text-[14px] font-semibold', on ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] text-[var(--mute)]')}>{t}</button>
          })}
        </div>
      </div>
      <div className="grid gap-2">
        <span className="text-[13px] font-semibold text-[var(--mute)]">Captions in</span>
        <Segmented options={LANGS} value={v.languages} onChange={(x: string) => set('languages', x)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[13px] font-semibold">Always say<textarea rows={2} className={field} value={v.must_say} onChange={(e) => set('must_say', e.target.value)} placeholder="Order on the app, link in bio" /></label>
        <label className="grid gap-1.5 text-[13px] font-semibold">Words to avoid<textarea rows={2} className={field} value={v.never_say} onChange={(e) => set('never_say', e.target.value)} placeholder="Cheap, discount" /></label>
      </div>
    </>
  )
}

function StepCreators({ s, setS }: StepProps) {
  const [mode, setMode] = React.useState(s.creator_ids.length ? 'From my shortlist' : 'Suggest creators for me')
  return (
    <>
      <Head title="Any posts made with creators?" line="Collab posts lift your reach 41%. We mark these slots; you pick the creator later, or we suggest one." />
      <div className="grid gap-2">
        <span className="text-[13px] font-semibold text-[var(--mute)]">Collab posts in this plan</span>
        <Segmented options={['None', '1', '2', '3', '4', '6']} value={s.collab_slots ? String(s.collab_slots) : 'None'} onChange={(v: string) => setS((x) => ({ ...x, collab_slots: v === 'None' ? 0 : Number(v) }))} />
      </div>
      {s.collab_slots > 0 && (
        <div className="grid gap-2">
          <span className="text-[13px] font-semibold text-[var(--mute)]">Who</span>
          <Segmented options={['Suggest creators for me', 'From my shortlist']} value={mode} onChange={setMode} />
          <p className="text-[13px] text-[var(--mute)]">{mode === 'From my shortlist' ? 'Your shortlist in Creator Match is empty, so we will suggest creators for each slot.' : 'Ideas that suit creators come with matched creators you can price in one tap.'}</p>
        </div>
      )}
      <div className="grid gap-2">
        <span className="text-[13px] font-semibold text-[var(--mute)]">Budget for creators this period, optional</span>
        <div className="flex flex-wrap gap-2">
          {BUDGETS.map(([k, l]) => (
            <button key={k} type="button" aria-pressed={s.brief.budget === k} onClick={() => setS((x) => ({ ...x, brief: { ...x.brief, budget: x.brief.budget === k ? '' : k } }))}
              className={cn('h-10 rounded-full border px-4 text-[14px] font-semibold', s.brief.budget === k ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] text-[var(--mute)] hover:border-[var(--ink)]')}>{l}</button>
          ))}
        </div>
        <span className="text-[12px] text-[var(--mute)]">Helps us suggest creators who fit. Never shared with creators.</span>
      </div>
    </>
  )
}

function StepReview({ s, cost, end, onStart }: { s: Setup; cost: number; end?: string; onStart: () => Promise<void> }) {
  const [short, setShort] = React.useState<SsCreditsError | null>(() => (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('state') === 'credits' ? new SsCreditsError('Not enough credits', cost, 12) : null))
  const perWeek = FORMATS.reduce((a, f) => a + (s.cadence[f] ?? 0), 0)
  const rows: [string, string][] = [
    ['Period', `${s.period[0].toUpperCase() + s.period.slice(1)}, ${fmtShort(s.start)}${end ? ` to ${fmtShort(end)}` : ''}`],
    ['Goals', s.goals.map((g) => GOAL_INFO[g].label).join(' and ') || 'None'],
    ['Key dates', `${s.key_dates.length} moments${s.key_dates.length ? `: ${s.key_dates.slice(0, 3).map((k) => k.name).join(', ')}${s.key_dates.length > 3 ? '...' : ''}` : ''}`],
    ['Formats', FORMATS.filter((f) => s.cadence[f]).map((f) => `${s.cadence[f]} ${((s.cadence[f] ?? 0) > 1 ? FORMAT_PLURAL[f] : FORMAT_LABEL[f]).toLowerCase()}`).join(', ') + ` a week (${perWeek})`],
    ['Voice', `${s.voice.tones.join(', ') || 'Neutral'}; captions in ${s.voice.languages}`],
    ['Selling', [s.brief.products, s.brief.launches].filter(Boolean).join('; ') || 'From your posts'],
    ['Offers', s.brief.offers || 'None this period'],
    ['Audience', `${s.brief.audience || 'Your current followers'}, in ${s.brief.countries.join(', ') || 'the UAE'}`],
    ['What worked', s.brief.worked.length ? `${s.brief.worked.length} of your posts${s.brief.worked_formats.length ? `, more ${s.brief.worked_formats.map((f) => FORMAT_PLURAL[f].toLowerCase()).join(' and ')}` : ''}` : 'Read from your posts'],
    ['Creators', (s.collab_slots ? `${s.collab_slots} collab posts` : 'None') + (s.brief.budget ? `, ${BUDGETS.find(([k]) => k === s.brief.budget)?.[1]}` : '')],
  ]
  return (
    <>
      <Head title="Ready to draft your plan" line="We read your posts, find what works, place your key dates and draft every post. You watch it happen; nothing is posted." />
      <dl className="grid gap-0 divide-y divide-[var(--line)] rounded-[20px] border border-[var(--line)]">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[110px_1fr] gap-4 px-4 py-3 text-[14px] sm:grid-cols-[160px_1fr]"><dt className="font-semibold text-[var(--mute)]">{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-1.5"><CreditCost n={cost} state={short ? 'short' : 'cost'} balance={short ? short.balance : undefined} /><span className="text-[13px] text-[var(--mute)]">Charged only when the plan is ready. Cancel any time while it drafts.</span></div>
        <HoldToConfirm label={`Draft my plan, ${cost} credits`} doneLabel="Drafting" undoSeconds={0}
          onConfirm={() => { onStart().catch((e) => { if (e instanceof SsCreditsError) setShort(e); else ssToast('Could not start the plan. Try again.') }) }} />
      </div>
      {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
    </>
  )
}

const BUDGETS: [Brief['budget'], string][] = [['none', 'No budget yet'], ['under_10k', 'Under ⃃10k'], ['10k_50k', '⃃10k to ⃃50k'], ['over_50k', 'Over ⃃50k']]
const COUNTRIES = ['UAE', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman']
const field = 'w-full rounded-2xl border border-[var(--line2)] bg-[var(--bg)] px-4 py-3 text-[14px] placeholder:text-[var(--mute)]'
const setBrief = (setS: StepProps['setS'], k: keyof Brief, v: Brief[keyof Brief]) => setS((x) => ({ ...x, brief: { ...x.brief, [k]: v } }))

function StepSell({ s, setS, themes }: StepProps & { themes: string[] }) {
  return (
    <>
      <Head title="What are you selling this period?" line="Name the products and collections to push, and anything launching. Ideas name them, so posts sell something real." />
      <label className="grid gap-1.5 text-[13px] font-semibold">Products and collections<textarea rows={2} className={field} value={s.brief.products} onChange={(e) => setBrief(setS, 'products', e.target.value)} placeholder="Winter menu, family bundle, the new app" /></label>
      {themes.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-semibold text-[var(--mute)]">Seen in your posts</span>
          {themes.slice(0, 6).map((t) => (
            <button key={t} type="button" onClick={() => setBrief(setS, 'products', [s.brief.products, t].filter(Boolean).join(', '))}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--line)] px-3 text-[12px] font-semibold hover:border-[var(--ink)]"><Plus className="size-3" />{t}</button>
          ))}
        </div>
      )}
      <label className="grid gap-1.5 text-[13px] font-semibold">Launching in this period<textarea rows={2} className={field} value={s.brief.launches} onChange={(e) => setBrief(setS, 'launches', e.target.value)} placeholder="New branch in Dubai Hills, 15 January" /></label>
      <p className="text-[12px] text-[var(--mute)]">Add a launch date in Key dates too, and we build the run-up around it.</p>
    </>
  )
}

function StepOffers({ s, setS }: StepProps) {
  return (
    <>
      <Head title="Any offers or promotions?" line="Discounts, bundles, giveaways, loyalty. We place them on the right days and say them the way your brand does." />
      <label className="grid gap-1.5 text-[13px] font-semibold">Offers<textarea rows={4} className={field} value={s.brief.offers} onChange={(e) => setBrief(setS, 'offers', e.target.value)} placeholder="Buy one get one on Tuesdays; 20% off on the app over the long weekend" /></label>
      <button type="button" onClick={() => setBrief(setS, 'offers', '')} className="w-fit text-[13px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">No offers this period</button>
    </>
  )
}

function StepAudience({ s, setS }: StepProps) {
  const on = (c: string) => s.brief.countries.includes(c)
  return (
    <>
      <Head title="Who are you selling to?" line="Who buys, and where. Ideas, captions and suggested creators follow them." />
      <label className="grid gap-1.5 text-[13px] font-semibold">Your customers<textarea rows={2} className={field} value={s.brief.audience} onChange={(e) => setBrief(setS, 'audience', e.target.value)} placeholder="Young families and office lunch crowds, 22 to 40" /></label>
      <div className="grid gap-2">
        <span className="text-[13px] font-semibold text-[var(--mute)]">Countries</span>
        <div className="flex flex-wrap gap-2">
          {COUNTRIES.map((c) => (
            <button key={c} type="button" aria-pressed={on(c)} onClick={() => setBrief(setS, 'countries', on(c) ? s.brief.countries.filter((x) => x !== c) : [...s.brief.countries, c])}
              className={cn('inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold', on(c) ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] text-[var(--mute)] hover:border-[var(--ink)]')}>
              {on(c) && <Check className="size-4" strokeWidth={2.4} />}{c}</button>
          ))}
        </div>
      </div>
    </>
  )
}

function StepWorked({ s, setS, w, loading }: StepProps & { w: WhatWorked | null; loading: boolean }) {
  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-[var(--stage)]" />
  const posts = w?.top_posts || []
  const on = (sc: string) => s.brief.worked.includes(sc)
  const fm = (w?.formats || []).filter((f) => f.type !== 'story').sort((a, b) => (b.avg_er ?? 0) - (a.avg_er ?? 0))
  return (
    <>
      <Head title="This is what worked for you" line="Read from your own posts. Keep the ones you want more of; we carry their hooks and formats into the plan." />
      {posts.length === 0 ? <p className="stage p-4 text-[14px] text-[var(--mute)]">We have too few of your posts to compare yet. The plan follows your goals and key dates.</p> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {posts.map((p) => (
            <button key={p.shortcode} type="button" aria-pressed={on(p.shortcode)} onClick={() => setBrief(setS, 'worked', on(p.shortcode) ? s.brief.worked.filter((x) => x !== p.shortcode) : [...s.brief.worked, p.shortcode])}
              className={cn('relative grid content-start gap-2 overflow-hidden rounded-[18px] border p-2 text-left transition-all', on(p.shortcode) ? 'border-[var(--ink)] ring-2 ring-[var(--ink)]' : 'border-[var(--line)] hover:border-[var(--ink)]')}>
              <span className="relative block aspect-square overflow-hidden rounded-[12px]" style={{ background: `var(--${p.type === 'carousel' ? 'car' : p.type})` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.thumb && <img src={p.thumb} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />}
                {on(p.shortcode) && <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><Check className="size-4" strokeWidth={2.6} /></span>}
              </span>
              <span className="flex items-center gap-1.5 text-[12px] font-semibold"><FormatDot type={p.type} />{FORMAT_LABEL[p.type]}{p.er_pct != null && <span className="ml-auto tabular-nums text-[var(--mute)]">{p.er_pct.toFixed(1)}%</span>}</span>
              <span className="line-clamp-2 text-[12px] text-[var(--mute)]">{p.caption || p.theme || 'No caption'}</span>
            </button>
          ))}
        </div>
      )}
      {fm.length > 0 && (
        <div className="grid gap-2">
          <span className="text-[13px] font-semibold text-[var(--mute)]">Formats to lean on</span>
          <div className="flex flex-wrap gap-2">
            {fm.map((f) => {
              const sel = s.brief.worked_formats.includes(f.type)
              return <button key={f.type} type="button" aria-pressed={sel} onClick={() => setBrief(setS, 'worked_formats', sel ? s.brief.worked_formats.filter((x) => x !== f.type) : [...s.brief.worked_formats, f.type])}
                className={cn('inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold', sel ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] text-[var(--mute)]')}>
                <FormatDot type={f.type} />{FORMAT_PLURAL[f.type]}{f.avg_er != null && <span className="font-medium tabular-nums">{f.avg_er.toFixed(1)}%</span>}</button>
            })}
          </div>
        </div>
      )}
      {(w?.lifts || []).length > 0 && <p className="stage p-4 text-[13px]"><b>What lifts your reach: </b>{w!.lifts.map((l) => `${l.label} ${l.lift_pct > 0 ? '+' : ''}${l.lift_pct}%`).join(', ')}</p>}
    </>
  )
}

/** No Instagram connected: the plan is built from their posts, so connecting comes first. */
export function NotConnected() {
  return (
    <section className="card mx-auto grid w-full max-w-[720px] justify-items-start gap-4 p-6 sm:p-10">
      <span className="grid size-12 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><Instagram className="size-5" /></span>
      <h1 className="disp text-[28px] font-extrabold leading-tight">Connect your Instagram to plan</h1>
      <p className="max-w-md text-[14px] text-[var(--mute)]">Your plan is built from your own posts: the formats, hours and hooks that work for you. Connect the account once and every plan reads it.</p>
      <Link href="/account" className="inline-flex h-11 items-center rounded-full bg-[var(--ink)] px-5 text-[14px] font-semibold text-[var(--bg)]">Connect Instagram</Link>
    </section>
  )
}

/* ── generation, seen working ──────────────────────────────────────────── */

/* Step names short enough to fit their row, so the waypoints never truncate and repeat them. */
const SHORT: Record<string, string> = { reading_posts: 'Reading your posts', finding_lifts: 'What lifts reach', placing_dates: 'Placing key dates', drafting: 'Drafting posts', checking_mix: 'Checking the mix' }

const VERB: Record<string, string> = { reading_posts: 'Reading', finding_lifts: 'Comparing', placing_dates: 'Placing', drafting: 'Writing', checking_mix: 'Checking' }

function Generating({ jobId, setup }: { jobId: string; setup: Setup }) {
  const router = useRouter()
  const qc = useQueryClient()
  const invalidate = useSsInvalidate()
  const api = React.useRef<WaypointsApi | null>(null)
  const [job, setJob] = React.useState<Job<DraftPartial, PlanJobResult> | null>(null)
  const [ready, setReady] = React.useState(false)
  const narrow = useNarrow()
  const ctrl = React.useRef<AbortController | null>(null)
  React.useEffect(() => {
    if (!ready) return
    const c = new AbortController(); ctrl.current = c
    const seen = new Set<string>(); const logged = new Set<string>(); let begun = false
    followJob<DraftPartial, PlanJobResult>(jobId, (j) => {
      setJob(j)
      const a = api.current; if (!a) return
      if (!begun) { a.begin('Drafting your plan', j.steps.map((x) => SHORT[x.key] || x.label)); begun = true }
      for (const st of j.steps) {
        if (st.state !== 'todo' && !seen.has(st.key)) { seen.add(st.key); a.step(VERB[st.key] || 'Working') }
        if (st.detail && !logged.has(st.key + st.detail) && st.key !== 'drafting') { logged.add(st.key + st.detail); a.log(st.detail) }
      }
      if (j.status === 'done') { a.done(); qc.invalidateQueries({ queryKey: ['ss', 'planner'] }); invalidate(); ssToast('Your plan is ready') }
    }, c.signal).catch(() => { /* cancelled */ })
    return () => c.abort()
  }, [ready, jobId]) // eslint-disable-line react-hooks/exhaustive-deps

  const items = job?.partial || []
  const done = job?.status === 'done'
  const failed = job?.status === 'failed' || job?.status === 'cancelled'
  const total = done ? job!.result?.items_count ?? items.length : null
  const drafting = job?.steps.find((x) => x.key === 'drafting')
  /* Weeks of the plan, Monday first; each fills in as drafts arrive. */
  const months = setup.period === 'month' ? 1 : setup.period === 'quarter' ? 3 : 12
  const sd = parse(setup.start)
  const end = ymd(new Date(sd.getFullYear(), sd.getMonth() + months, sd.getDate() - 1))
  const weeks: string[] = []
  for (let w = weekStart(setup.start); w <= (job?.result?.to || end) && weeks.length < 60; w = addDays(w, 7)) weeks.push(w)
  const byDay = new Map<string, DraftPartial[]>()
  for (const it of items) byDay.set(it.date, [...(byDay.get(it.date) || []), it])
  const latest = items[items.length - 1]
  return (
    <div className="grid gap-6">
      <Crumbs items={[{ label: 'Content Planner', href: '/planner' }, { label: 'New plan' }, { label: 'Drafting' }]} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <aside className="card grid min-w-0 gap-4 overflow-hidden p-5 xl:sticky xl:top-6">
          <div className="grid gap-1">
            <span className="text-[13px] font-semibold text-[var(--mute)]">{done ? 'Done' : failed ? 'Stopped' : 'Working'}</span>
            <b className="disp text-[24px] font-extrabold leading-tight">{done ? `${total} posts drafted` : failed ? 'The draft stopped' : drafting?.state === 'active' ? `Drafted ${items.length} posts` : 'Reading your account'}</b>
            {failed && <span className="text-[13px] text-[var(--mute)]">No credits were used. Try again in a minute; it usually goes through.</span>}
          </div>
          <AgentWaypoints onReady={(a: WaypointsApi) => { api.current = a; setReady(true) }} className="min-h-[300px]" width={narrow ? 300 : 340} />
          {latest && !done && (
            <div key={latest.pid} className="stage grid gap-1 p-3 animate-in fade-in slide-in-from-bottom-1">
              <span className="flex items-center gap-2 text-[12px] font-semibold text-[var(--mute)]"><FormatDot type={latest.type} />{FORMAT_LABEL[latest.type]}, {fmtShort(latest.date)} {latest.time}</span>
              <b className="text-[14px]">{latest.title}</b>
              <span className="line-clamp-2 text-[12px] text-[var(--mute)]">{latest.why}</span>
            </div>
          )}
          {done ? (
            <ActionButton label="Open your plan" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={() => router.push('/planner')} />
          ) : failed ? (
            <ActionButton label="Back to the setup" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={() => router.push('/planner/new?step=Review')} />
          ) : (
            <button type="button" onClick={async () => { await depthApi.jobs.cancel(jobId).catch(() => null); ctrl.current?.abort(); router.push('/planner') }}
              className="h-11 rounded-full border border-[var(--line)] text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Cancel, no credits used</button>
          )}
        </aside>

        <section className="card grid gap-3 p-4 sm:p-5" aria-label="Your plan, filling in">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <b className="text-[16px]">{fmtShort(setup.start)} to {fmtShort(job?.result?.to || end)}</b>
            <span className="flex flex-wrap gap-3 text-[12px] text-[var(--mute)]">{FORMATS.map((f) => <span key={f} className="flex items-center gap-1.5"><FormatDot type={f} />{FORMAT_LABEL[f]}</span>)}</span>
          </div>
          <div className="grid grid-cols-[52px_repeat(7,minmax(0,1fr))] gap-1 text-[11px] font-semibold text-[var(--mute)]">
            <span />{DAYS.map((d) => <span key={d} className="px-1">{d}</span>)}
          </div>
          <div className="grid gap-1">
            {weeks.map((w) => (
              <div key={w} className="grid grid-cols-[52px_repeat(7,minmax(0,1fr))] gap-1">
                <span className="pt-1.5 text-[11px] font-semibold text-[var(--mute)]">{fmtShort(w)}</span>
                {DAYS.map((_, k) => {
                  const d = addDays(w, k); const list = byDay.get(d) || []
                  const outside = d < setup.start || d > (job?.result?.to || end)
                  return (
                    <div key={d} className={cn('flex min-h-[34px] flex-wrap content-start gap-1 rounded-[8px] p-1', outside ? 'opacity-30' : 'bg-[var(--stage)]')}>
                      {list.map((it) => (
                        <span key={it.pid} title={`${FORMAT_LABEL[it.type]}: ${it.title}`}
                          className={cn('h-[22px] min-w-[22px] flex-1 rounded-[6px] animate-in zoom-in-50 fade-in duration-500', it.key_date && 'ring-2 ring-[var(--ink)]')}
                          style={{ background: `var(--${it.type === 'carousel' ? 'car' : it.type})` }} />
                      ))}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          <p className="text-[12px] text-[var(--mute)]">Outlined squares sit on a key date.</p>
        </section>
      </div>
    </div>
  )
}
