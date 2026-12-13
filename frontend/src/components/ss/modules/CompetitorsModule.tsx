'use client'

/** /competitors: pick rivals, build (agent-waypoints with the real job steps), then share of voice. */
import { useReviewState } from '../review/registry'
import { CompetitorsReview } from '../report/ModuleStates'
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ssApi, compactNum, SsCreditsError, type CompetitorsResponse, type RivalSuggestion } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { AgentWaypoints, ssToast, type WaypointsApi } from '../mf'
import { CompetitorsOverview } from './competitors/CompetitorsOverview'
import { Avatar, CreditsShort, ErrorState, Icon, ModuleGate, useOverview, useSsInvalidate } from '../ui'

const BUILD_COST = 150
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function CompetitorsModule() {
  const review = useReviewState('competitors')
  if (review) return <CompetitorsReview state={review} />
  return <ModuleGate moduleKey="competitors">{() => <CompetitorsBody />}</ModuleGate>
}

function CompetitorsBody() {
  const [building, setBuilding] = React.useState(false)
  const q = useQuery({
    queryKey: ['ss', 'competitors'], queryFn: ssApi.competitors.get,
    refetchInterval: (s) => ((s.state.data as CompetitorsResponse | undefined)?.state === 'building' ? 2500 : false),
  })
  if (q.isLoading) return <Skeleton className="h-[480px] rounded-[32px]" />
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const data = q.data!
  if (data.state === 'ready' && !building) return <CompetitorsOverview />
  return <Build data={data} onBuilding={setBuilding} onDone={() => { setBuilding(false); q.refetch() }} />
}

/* ── build flow ────────────────────────────────────────────────────────── */

export function Build({ data, onBuilding, onDone }: { data: CompetitorsResponse; onBuilding: (b: boolean) => void; onDone: () => void }) {
  const sug = useQuery({ queryKey: ['ss', 'competitors', 'suggest'], queryFn: ssApi.competitors.suggest, enabled: data.state === 'none' })
  const invalidate = useSsInvalidate()
  const [picked, setPicked] = React.useState<Set<string>>(new Set())
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const [extra, setExtra] = React.useState('')
  const [busy, setBusy] = React.useState(data.state === 'building')
  const [step, setStep] = React.useState('Reading rival profiles')

  React.useEffect(() => {
    if (sug.data && picked.size === 0) setPicked(new Set(sug.data.items.slice(0, 5).map((s) => s.username)))
  }, [sug.data]) // eslint-disable-line react-hooks/exhaustive-deps

  const follow = React.useCallback(async () => {
    for (let i = 0; i < 120; i++) {
      const r = await ssApi.competitors.get().catch(() => null)
      const run = (r?.job?.steps || []).find((s) => s.state === 'running')
      if (run) setStep(run.label)
      if (!r || r.state === 'ready' || r.job?.state === 'done') break
      if (r.job?.state === 'failed') { ssToast('Something went wrong. Nothing more will be charged.'); break }
      await wait(2000)
    }
    onDone()
  }, [onDone])


  const items: RivalSuggestion[] = sug.data?.items || []
  const toggle = (u: string) => setPicked((p) => {
    const n = new Set(p)
    if (n.has(u)) n.delete(u); else if (n.size < 8) n.add(u); else ssToast('Up to 8 rivals')
    return n
  })

  const agentRef = React.useRef<WaypointsApi | null>(null)
  const ov = useOverview()
  const start = () => {
    if (picked.size < 3) { ssToast('Pick at least 3 rivals'); return }
    agentRef.current = null; setBusy(true); onBuilding(true)
  }
  /* The agent card: confirm the credits, start the build, then mirror the server's real steps. */
  const runAgent = async (w: WaypointsApi) => {
    const usernames = [...picked]
    const already = data.state === 'building'
    w.begin(already ? 'Building your competitor list' : `Track ${usernames.length} rivals`, ['Confirm credits', 'Read their posts', 'Find their creators', 'Compare with you'])
    if (!already) {
      w.step('Confirming')
      const ok = await w.confirm(`Use ${BUILD_COST} credits? You have ${ov.data?.credits.balance ?? 0}.`, { meta: String(BUILD_COST) })
      if (!ok) { w.log('Nothing spent', '0'); w.done(); setBusy(false); onBuilding(false); return }
      try { await ssApi.competitors.build(usernames) } catch (e) {
        if (e instanceof SsCreditsError) setShort(e)
        w.log(e instanceof Error ? e.message : 'Could not start', 'stopped'); w.done(); setTimeout(() => { setBusy(false); onBuilding(false) }, 1500); return
      }
      w.log(`Tracking ${usernames.length} rivals`, `${BUILD_COST} credits`); invalidate()
    }
    const logged = new Set<string>()
    for (let i = 0; i < 120; i++) {
      const r = await ssApi.competitors.get().catch(() => null)
      for (const s of r?.job?.steps || []) {
        if (s.state === 'running' && !logged.has(`r:${s.label}`)) { logged.add(`r:${s.label}`); w.step(s.label) }
        if (s.state === 'done' && !logged.has(`d:${s.label}`)) { logged.add(`d:${s.label}`); w.log(s.log || s.label, s.meta || 'done') }
      }
      if (!r || r.state === 'ready' || r.job?.state === 'done') break
      if (r.job?.state === 'failed') { w.log('Something went wrong. Nothing more will be charged.', 'stopped'); break }
      await wait(2000)
    }
    w.done(); onDone()
  }

  const [pickMode, setPickMode] = React.useState(false)
  /* Not built yet: the agent shows how it found each rival, then asks. */
  const introduce = async (w: WaypointsApi, list: RivalSuggestion[]) => {
    w.begin('Find your rivals', ['Find brands like you', 'Choose who to track', 'Confirm credits', 'Read their posts', 'Find their creators', 'Compare with you'])
    w.step('Finding')
    for (const r of list.slice(0, 5)) w.log(`${r.full_name || '@' + r.username}${r.reason ? ': ' + r.reason.toLowerCase() : ''}`, r.followers != null ? compactNum(r.followers) : '')
    w.step('Choose who to track')
    const a = await w.ask(`Track these ${Math.min(5, list.length)}?`, [`Track all ${Math.min(5, list.length)}`, 'Pick myself'])
    if (a.startsWith('Track')) { setPicked(new Set(list.slice(0, 5).map((x) => x.username))); agentRef.current = null; setBusy(true); onBuilding(true) }
    else { w.log('You pick below', ''); setPickMode(true) }
  }
  const introduced = React.useRef(false)

  if (busy) {
    return (
      <section className="stage grid justify-items-center gap-4 p-6 sm:p-10">
        <AgentWaypoints key="run" onReady={(w: WaypointsApi) => { if (!agentRef.current) { agentRef.current = w; runAgent(w) } }} />
      </section>
    )
  }
  if (!pickMode) {
    return (
      <div className="grid gap-6">
        {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
        <section className="stage grid justify-items-center gap-4 p-6 sm:p-10">
          {sug.isError ? <ErrorState title="Suggestions did not load" error={sug.error} onRetry={() => sug.refetch()} />
            : !sug.data ? <Skeleton className="h-[420px] w-full max-w-[460px] rounded-[22px]" />
              : <AgentWaypoints key="intro" onReady={(w: WaypointsApi) => { if (!introduced.current) { introduced.current = true; introduce(w, items) } }} />}
        </section>
      </div>
    )
  }

  return (
    <div className="grid gap-6">
      {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
      <section className="stage grid gap-5 p-5 sm:p-8">
        <h2 className="disp m-0 text-[30px] font-bold leading-tight">Who are you up against?</h2>
        {sug.isLoading ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-[22px]" />)}</div>
          : sug.isError ? <ErrorState title="Suggestions did not load" error={sug.error} onRetry={() => sug.refetch()} /> : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((s) => {
                const on = picked.has(s.username)
                return (
                  <li key={s.username}>
                    <button type="button" onClick={() => toggle(s.username)} aria-pressed={on}
                      className={cn('group relative grid w-full justify-items-center gap-2 rounded-[22px] border p-4 text-center transition-all duration-300 hover:-translate-y-0.5',
                        on ? 'border-[var(--ink)] bg-[var(--lime2)]' : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)]')}>
                      <span className={cn('absolute right-3 top-3 grid size-6 place-items-center rounded-full border transition-colors', on ? 'border-[var(--ink)] bg-[var(--lime)]' : 'border-[var(--line)]')}>{on && <Icon name="check" className="!size-3.5 text-[#111]" />}</span>
                      <Avatar src={s.avatar} name={s.username} size={56} />
                      <b className="max-w-full truncate text-[15px]">{s.full_name || `@${s.username}`}</b>
                      <span className="text-[12px] text-[var(--mute)]">{s.followers != null ? compactNum(s.followers) : ''}</span>
                      {s.reason && <span className="rounded-full bg-[var(--stage)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink2)]">{s.reason}</span>}
                    </button>
                  </li>
                )
              })}
              <li>
                <label className="grid h-full min-h-[132px] place-items-center gap-2 rounded-[22px] border border-dashed border-[var(--line2)] p-4 text-center focus-within:border-[var(--ink)]">
                  <Icon name="plus" />
                  <input value={extra} onChange={(e) => setExtra(e.target.value.replace(/^@/, '').trim())} placeholder="@another brand"
                    onKeyDown={(e) => { if (e.key === 'Enter' && extra) { toggle(extra); setExtra('') } }}
                    className="w-full bg-transparent text-center text-[14px] outline-none" autoCapitalize="off" spellCheck={false} />
                </label>
              </li>
            </ul>
          )}
        {[...picked].filter((u) => !items.some((i) => i.username === u)).length > 0 && (
          <div className="flex flex-wrap gap-2">{[...picked].filter((u) => !items.some((i) => i.username === u)).map((u) => (
            <button key={u} type="button" className="chip" onClick={() => toggle(u)}>@{u} <Icon name="plus" className="!size-3.5 rotate-45" /></button>
          ))}</div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={start} disabled={picked.size < 3}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--ink)] px-6 text-[15px] font-semibold text-[var(--bg)] transition-transform hover:scale-[1.02] active:scale-[.98] disabled:opacity-40">
            Build with {picked.size}<span className="rounded-full bg-[var(--lime)] px-2 py-0.5 text-[12px] font-bold text-[#111]">{BUILD_COST} credits</span>
          </button>
          <span className="text-[13px] text-[var(--mute)]">Then 100 a month</span>
        </div>
      </section>
    </div>
  )
}

/** Building: the rivals circle a pulsing star, one step line under a progress bar. */
export function BuildingCard({ title, step, faces = [] }: { title: string; step: string; faces?: (string | null | undefined)[] }) {
  return (
    <div className="stage relative grid place-items-center gap-7 overflow-hidden px-6 py-14 text-center" role="status">
      <div className="relative grid size-40 place-items-center">
        <span className="absolute inset-0 animate-[spin_9s_linear_infinite] rounded-full border border-dashed border-[var(--line2)]" />
        {faces.slice(0, 6).map((f, n, arr) => (
          <span key={n} className="absolute left-1/2 top-1/2 size-10" style={{ transform: `rotate(${(n * 360) / arr.length}deg) translateY(-80px) rotate(${(-n * 360) / arr.length}deg)`, marginLeft: -20, marginTop: -20 }}>
            {f ? <img src={f} alt="" className="size-10 rounded-full object-cover ring-2 ring-[var(--bg)]" /> : <span className="block size-10 rounded-full bg-[var(--bg)] ring-2 ring-[var(--line)]" />}
          </span>
        ))}
        <span className="grid size-16 animate-pulse place-items-center rounded-full bg-[var(--lime)] text-[#111] shadow-[0_0_0_12px_rgba(215,242,92,.25)]">
          <svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z" fill="currentColor" /></svg>
        </span>
      </div>
      <h2 className="disp m-0 text-[30px] font-bold leading-tight">{title}</h2>
      <span key={step} className="text-[14px] font-semibold text-[var(--ink2)] animate-in fade-in slide-in-from-bottom-1">{step}</span>
    </div>
  )
}
