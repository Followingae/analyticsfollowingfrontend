'use client'

/**
 * New creator calendar, in the approved order: regions, moments (with AI picks), what you sell,
 * goal and budget with the monthly mix, review. Then the build runs live (agent waypoints) and the
 * calendar opens.
 */
import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AlarmClock, Camera, Check, Footprints, Heart, Info, Megaphone, Rocket, ShoppingBag, Sparkles, Target, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { calendarApi, BUDGET_LABEL, type Budget, type CalGoal, type Mix, type Moment } from '@/services/ssCalendar'
import { EMPTY_BRIEF, type Detected, type Setup } from '@/services/ssPlanner'
import { fixturesOn, SsCreditsError } from '@/services/ssApi'
import { followJob, type Job } from '@/services/ssDepth'
import { ActionButton, AgentWaypoints, Segmented, ssToast, type WaypointsApi } from '../../../mf'
import { CreditsShort } from '../../../ui'
import { useNarrow } from '../../../depth/charts'
import { StepSelling } from '../SetupSteps'
import { Stepper } from './CalendarBoard'

export const CAL_STEPS = ['Regions', 'Moments', 'What you sell', 'Goal and budget', 'Review'] as const
const REGIONS: [string, string][] = [['AE', 'UAE'], ['SA', 'Saudi Arabia'], ['QA', 'Qatar'], ['KW', 'Kuwait'], ['BH', 'Bahrain'], ['OM', 'Oman']]
const GOALS: { k: CalGoal; icon: typeof Rocket; label: string }[] = [
  { k: 'awareness', icon: Megaphone, label: 'Awareness' }, { k: 'launches', icon: Rocket, label: 'Launch' },
  { k: 'footfall', icon: Footprints, label: 'Footfall' }, { k: 'sales', icon: ShoppingBag, label: 'Sales' }, { k: 'community', icon: Heart, label: 'Community' },
]
const UGC: Record<Budget, number> = { none: 2, under_10k: 3, '10k_50k': 5, over_50k: 8 }
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const short = (s: string) => { const [, m, d] = s.split('-').map(Number); return `${d} ${MON[m - 1]}` }

export function CalendarNew({ review }: { review?: string } = {}) {
  const narrow = useNarrow()
  const router = useRouter()
  const qc = useQueryClient()
  const initial = review === 'generating' || review === 'credits' ? 4 : Math.max(0, CAL_STEPS.indexOf((review || 'Regions') as typeof CAL_STEPS[number]))
  const [focus] = React.useState(() => typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('focus') || '')
  const [step, setStep] = React.useState(initial)
  const [period, setPeriod] = React.useState<'month' | 'quarter' | 'year'>('quarter')
  const [regions, setRegions] = React.useState<string[]>(['AE', 'SA'])
  const [off, setOff] = React.useState<string[]>([])
  const [aiOn, setAiOn] = React.useState<string[]>([])
  const [det, setDet] = React.useState<Detected | null>(null)
  const [picked, setPicked] = React.useState<string[]>([])
  const [ss, setSs] = React.useState<Setup>(() => ({ period: 'quarter', start: '', goals: ['awareness'], key_dates: [], cadence: {}, voice: { tones: [], languages: 'Both', must_say: focus ? `Focus: ${focus}` : '', never_say: '', products: '' }, collab_slots: 0, creator_ids: [], brief: { ...EMPTY_BRIEF } }))
  const [goal, setGoal] = React.useState<CalGoal>('awareness')
  const [budget, setBudget] = React.useState<Budget>('10k_50k')
  const [mix, setMix] = React.useState<Mix>({ brand: 13, ugc: 5, boost: 3 })
  const [credits, setCredits] = React.useState<SsCreditsError | null>(null)
  const [running, setRunning] = React.useState(review === 'generating')
  const mq = useQuery({ queryKey: ['ss', 'calendar', 'moments', period, regions.join(','), det?.summary || ''],
    queryFn: () => calendarApi.moments(period, undefined, regions, det?.summary), enabled: regions.length > 0, staleTime: 300_000 })
  React.useEffect(() => { setMix((m) => ({ ...m, ugc: UGC[budget], boost: budget === 'none' ? 0 : Math.ceil(UGC[budget] / 2) })) }, [budget])
  React.useEffect(() => { if (review === 'credits') setCredits(new SsCreditsError('Not enough credits', 100, 12)) }, [review])
  const moms = mq.data?.moments || []
  const ai = mq.data?.ai_moments || []
  const chosen = moms.filter((m) => !off.includes(m.id)).concat(ai.filter((m) => aiOn.includes(m.id)))
  const findings = (det?.findings || []).filter((f) => !picked.length || picked.includes(f.id))

  const go = async () => {
    setCredits(null)
    try {
      const { job_id } = await calendarApi.create({ period, countries: regions, moment_ids: moms.filter((m) => !off.includes(m.id)).map((m) => m.id),
        ai_moments: ai.filter((m) => aiOn.includes(m.id)), detected: det ? { ...det, findings } : null, products: ss.brief.products, goal, budget, mix })
      setRunning(true)
      return job_id
    } catch (e) { if (e instanceof SsCreditsError) { setCredits(e); return null } throw e }
  }

  if (running) return <Generating chosen={chosen} onDone={() => { qc.invalidateQueries({ queryKey: ['ss', 'calendar'] }); router.push('/planner') }} start={review !== 'generating' ? go : undefined} />

  return (
    <div className="grid gap-6">
      <nav aria-label="Steps" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {CAL_STEPS.map((t, i) => (
          <button key={t} type="button" onClick={() => i <= step && setStep(i)} aria-current={i === step ? 'step' : undefined}
            className={cn('chip shrink-0', i === step && 'l', i > step && 'opacity-50')}>
            {i < step ? <Check className="size-3.5" aria-hidden="true" /> : <span className="tabular-nums">{i + 1}</span>}{t}
          </button>
        ))}
      </nav>

      <section className="stage grid gap-6 p-5 sm:p-8">
        {step === 0 && (
          <>
            {focus && <span className="chip l w-fit">From your audit: {focus}</span>}
            <Head title="Where do you sell" line="Each market has its own moments. Pick every one you post for." />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {REGIONS.map(([k, n]) => {
                const on = regions.includes(k)
                return (
                  <button key={k} type="button" aria-pressed={on} onClick={() => setRegions(on ? regions.filter((x) => x !== k) : [...regions, k])}
                    className={cn('card flex items-center justify-between gap-2 p-4 text-left text-[16px] font-semibold transition', on && 'ring-2 ring-[var(--ink)]')}>
                    {n}<span className={cn('grid size-6 place-items-center rounded-full', on ? 'bg-[var(--lime)]' : 'bg-[var(--stage)]')}>{on && <Check className="size-3.5 text-[#0d0f12]" aria-hidden="true" />}</span>
                  </button>
                )
              })}
            </div>
            <div className="grid gap-2"><span className="text-[13px] font-semibold">Plan length</span>
              <Segmented options={['Month', 'Quarter', 'Year']} value={period[0].toUpperCase() + period.slice(1)} onChange={(v: string) => setPeriod(v.toLowerCase() as typeof period)} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <Head title="Your moments" line="With the dates you must book creators and send the brief by." />
            {mq.isLoading && <div className="grid gap-2">{[0, 1, 2].map((k) => <div key={k} className="h-16 animate-pulse rounded-[18px] bg-[var(--bg)]" />)}</div>}
            <div className="grid gap-2">
              {moms.map((m) => <MomentRow key={m.id} m={m} on={!off.includes(m.id)} toggle={() => setOff(off.includes(m.id) ? off.filter((x) => x !== m.id) : [...off, m.id])} />)}
            </div>
            {ai.length > 0 && (
              <div className="grid gap-2">
                <span className="flex items-center gap-2 text-[13px] font-semibold"><Sparkles className="size-4" aria-hidden="true" />Also worth it for your brand</span>
                {ai.map((m) => <MomentRow key={m.id} m={m} on={aiOn.includes(m.id)} toggle={() => setAiOn(aiOn.includes(m.id) ? aiOn.filter((x) => x !== m.id) : [...aiOn, m.id])} />)}
              </div>
            )}
          </>
        )}

        {step === 2 && <StepSelling s={ss} setS={setSs} det={det} setDet={setDet} picked={picked} setPicked={setPicked} />}

        {step === 3 && (
          <>
            <Head title="Goal and budget" line="We set the monthly mix from your budget. Change any number." />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {GOALS.map((g) => (
                <button key={g.k} type="button" aria-pressed={goal === g.k} onClick={() => setGoal(g.k)}
                  className={cn('card grid justify-items-start gap-2 p-4 text-[14px] font-semibold', goal === g.k && 'ring-2 ring-[var(--ink)]')}>
                  <g.icon className="size-5" aria-hidden="true" />{g.label}
                </button>
              ))}
            </div>
            <div className="grid gap-2"><span className="text-[13px] font-semibold">Creator budget a month</span>
              <Segmented options={Object.values(BUDGET_LABEL)} value={BUDGET_LABEL[budget]} onChange={(v: string) => setBudget((Object.keys(BUDGET_LABEL) as Budget[]).find((k) => BUDGET_LABEL[k] === v)!)} />
            </div>
            <div className="card p-5">
              <div className="grid gap-3 sm:grid-cols-3">
                {([['brand', 'Brand posts', Megaphone], ['ugc', 'Creator shoots', Camera], ['boost', 'Paid boosts', Target]] as const).map(([k, label, I]) => (
                  <div key={k} className="grid gap-2 rounded-[18px] bg-[var(--stage)] p-3">
                    <span className="flex items-center gap-2 text-[13px] font-semibold"><I className="size-4" aria-hidden="true" />{label}</span>
                    <Stepper value={mix[k]} max={k === 'boost' ? mix.ugc : 30} label={label} onChange={(v) => setMix({ ...mix, [k]: v })} />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <Head title="Ready to build" line="Every shoot comes with a hook, beats, shots, creators and a budget." />
            {mq.data && !mq.data.has_report && (
              <div className="flex items-start gap-3 rounded-[18px] bg-[var(--lime2)] p-4 text-[14px]"><Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />No Account Intelligence report yet. Posting hours use region and category defaults.</div>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Sum n={regions.length} label="markets" />
              <Sum n={chosen.length} label="moments" />
              <Sum n={findings.length} label="pillars to push" />
              <Sum n={mix.ugc} label="shoots a month" />
            </div>
            {credits ? <CreditsShort error={credits} onDismiss={() => setCredits(null)} /> : (
              <div className="flex flex-wrap items-center gap-4">
                <ActionButton label={`Build my calendar, ${mq.data?.costs?.[period] ?? ''} credits`} busyLabel="Starting" doneLabel="Building" tone="lime" resetAfter={2}
                  onAction={async () => { await go() }} />
                <span className="text-[13px] text-[var(--mute)]">Charged only when the calendar is ready.</span>
              </div>
            )}
          </>
        )}

        {step < 4 && (
          <div className="flex items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
            <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
            <button type="button" className="btn !bg-[var(--ink)] !text-[var(--on-ink)]" disabled={step === 0 && !regions.length} onClick={() => setStep(step + 1)}>Next</button>
          </div>
        )}
      </section>
    </div>
  )
}

function Head({ title, line }: { title: string; line: string }) {
  return (
    <div className="grid gap-2">
      <h1 className="disp text-[28px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[36px]">{title}</h1>
      <p className="max-w-xl text-[15px] text-[var(--ink2)]">{line}</p>
    </div>
  )
}

function Sum({ n, label }: { n: number; label: string }) {
  return <div className="card grid gap-1 p-4"><span className="disp text-[30px] font-extrabold leading-none">{n}</span><span className="text-[13px] text-[var(--mute)]">{label}</span></div>
}

function MomentRow({ m, on, toggle }: { m: Moment; on: boolean; toggle: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={toggle}
      className={cn('card grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-3 text-left transition sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:p-4', !on && 'opacity-55')}>
      <span className={cn('grid size-6 place-items-center rounded-full', on ? 'bg-[var(--lime)]' : 'bg-[var(--stage)]')}>{on && <Check className="size-3.5 text-[#0d0f12]" aria-hidden="true" />}</span>
      <span className="grid min-w-0 gap-0.5">
        <span className="truncate text-[15px] font-semibold">{m.name}</span>
        <span className="text-[12px] text-[var(--mute)]">{short(m.date)}{m.end ? ` to ${short(m.end)}` : ''}{m.approx ? ', expected' : ''} · {m.countries.join(', ')}</span>
        {m.why && <span className="text-[12px] text-[var(--ink2)]">{m.why}</span>}
      </span>
      <span className="col-span-2 flex flex-wrap gap-1.5 text-[12px] font-semibold sm:col-span-1 sm:justify-end">
        <span className={cn('chip !py-1', m.late && '!bg-[var(--warn-t)]')}><Users className="size-3.5" aria-hidden="true" />Book {short(m.book_by)}</span>
        <span className="chip !py-1"><AlarmClock className="size-3.5" aria-hidden="true" />Brief {short(m.brief_by)}</span>
      </span>
    </button>
  )
}

/** The build, live: waypoints on the left, shoots landing on the right. */
function Generating({ chosen, onDone, start }: { chosen: Moment[]; onDone: () => void; start?: () => Promise<string | null> }) {
  const narrow = useNarrow()
  const api = React.useRef<WaypointsApi | null>(null)
  const [ready, setReady] = React.useState(false)
  const [landed, setLanded] = React.useState<string[]>([])
  const began = React.useRef(false)
  React.useEffect(() => {
    if (!ready || began.current) return
    began.current = true
    const a = api.current!
    const labels = ['Reading your regions and moments', 'Turning what you sell into pillars', 'Setting the monthly mix', 'Matching bookable creators', 'Writing each shoot', 'Laying out the calendar']
    a.begin('Building your creator calendar', labels)
    ;(async () => {
      const id = start ? await start() : null
      if (start && !id) return
      if (!id || fixturesOn()) {
        for (const [i, l] of labels.entries()) {
          a.step(l); a.log(i === 0 ? `${chosen.length} moments` : i === 3 ? '14 bookable creators matched' : i === 4 ? 'Hook, beats and shots for each shoot' : 'Done')
          if (i === 4) for (const m of chosen.slice(0, 5)) { setLanded((x) => [...x, m.name]); await new Promise((r) => setTimeout(r, 450)) }
          await new Promise((r) => setTimeout(r, 700))
        }
        a.done(); return
      }
      let last = ''
      const j = await followJob<unknown, { plan_id: string }>(id, (job: Job<unknown, { plan_id: string }>) => {
        const act = job.steps.find((s) => s.state === 'active')
        if (act && act.key !== last) { last = act.key; a.step(act.label) }
        if (act?.detail) a.log(act.detail)
      })
      if (j.status === 'done') { a.done(); setTimeout(onDone, 900) } else ssToast(j.error || 'The build stopped. Nothing was charged.')
    })().catch(() => ssToast('The build stopped. Nothing was charged.'))
  }, [ready]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="stage grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <AgentWaypoints onReady={(a: WaypointsApi) => { api.current = a; setReady(true) }} className="min-h-[320px]" width={narrow ? 300 : 340} />
      <div className="grid content-start gap-3">
        <span className="text-[13px] font-semibold text-[var(--mute)]">Shoots landing</span>
        {chosen.slice(0, 5).map((m, i) => (
          <div key={m.id} className={cn('card flex items-center gap-3 p-4 transition-all duration-500', landed.includes(m.name) ? 'opacity-100' : 'translate-y-1 opacity-30')} style={{ transitionDelay: `${i * 40}ms` }}>
            <Camera className="size-5 shrink-0" aria-hidden="true" />
            <span className="grid min-w-0"><span className="truncate text-[15px] font-semibold">{m.name}</span><span className="text-[12px] text-[var(--mute)]">Book by {short(m.book_by)}</span></span>
          </div>
        ))}
      </div>
    </section>
  )
}
