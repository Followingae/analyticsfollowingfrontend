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
    if (sug.data && picked.size === 0) setPicked(new Set(sug.data.items.slice(0, MAX_RIVALS).map((s) => s.username)))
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
    if (n.has(u)) n.delete(u); else if (n.size < MAX_RIVALS) n.add(u); else ssToast(`Up to ${MAX_RIVALS} rivals. Remove one first.`)
    return n
  })

  const agentRef = React.useRef<WaypointsApi | null>(null)
  const ov = useOverview()
  const start = () => {
    if (picked.size < 1) { ssToast('Pick at least one rival'); return }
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
  const pickedRef = React.useRef(picked); pickedRef.current = picked
  const introduce = async (w: WaypointsApi, list: RivalSuggestion[]) => {
    w.begin('Find your rivals', ['Find brands like you', 'Confirm your rivals', 'Confirm credits', 'Read their posts', 'Find their creators', 'Compare with you'])
    w.step('Finding')
    for (const r of list.slice(0, MAX_RIVALS)) w.log(`${r.full_name || '@' + r.username}${r.reason ? ': ' + r.reason.toLowerCase() : ''}`, r.followers != null ? compactNum(r.followers) : '')
    w.step('Confirm your rivals')
    const a = await w.ask('Are these your rivals? Swap any above first.', ['Yes, track them', 'Change'])
    if (a.startsWith('Yes')) go()
    else { w.log('Swap them above, then press Track', ''); setPickMode(true) }
  }
  const go = () => { if (pickedRef.current.size < 1) { ssToast('Pick at least one rival'); return } agentRef.current = null; setBusy(true); onBuilding(true) }
  const introduced = React.useRef(false)

  const lookup = (u: string) => items.find((i) => i.username === u)
  const row = (locked: boolean) => (
    <RivalRow picked={[...picked]} lookup={lookup} locked={locked} spare={items.filter((i) => !picked.has(i.username))}
      onRemove={(u) => toggle(u)} onAdd={(u) => toggle(u)} />
  )
  if (busy) {
    return (
      <section className="stage grid justify-items-center gap-6 p-6 sm:p-10">
        {row(true)}
        <AgentWaypoints key="run" onReady={(w: WaypointsApi) => { if (!agentRef.current) { agentRef.current = w; runAgent(w) } }} />
      </section>
    )
  }
  return (
      <div className="grid gap-6">
        {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
        <section className="stage grid justify-items-center gap-6 p-6 sm:p-10">
          {sug.data && row(false)}
          {pickMode && (
            <button type="button" onClick={go} disabled={picked.size < 1}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--ink)] px-6 text-[15px] font-semibold text-[var(--bg)] transition-transform hover:scale-[1.02] active:scale-[.98] disabled:opacity-40">
              Track {picked.size}<span className="rounded-full bg-[var(--lime)] px-2 py-0.5 text-[12px] font-bold text-[#111]">{BUILD_COST} credits</span>
            </button>
          )}
          {sug.isError ? <ErrorState title="Suggestions did not load" error={sug.error} onRetry={() => sug.refetch()} />
            : !sug.data ? <Skeleton className="h-[420px] w-full max-w-[460px] rounded-[22px]" />
              : <AgentWaypoints key="intro" onReady={(w: WaypointsApi) => { if (!introduced.current) { introduced.current = true; introduce(w, items) } }} />}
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

const MAX_RIVALS = 4

/** The rivals as logos: remove with ×, add from the suggestions or by handle. Up to four. */
function RivalRow({ picked, lookup, locked, spare, onRemove, onAdd }: {
  picked: string[]; lookup: (u: string) => RivalSuggestion | undefined; locked: boolean; spare: RivalSuggestion[]
  onRemove: (u: string) => void; onAdd: (u: string) => void
}) {
  const [adding, setAdding] = React.useState(false)
  const [handle, setHandle] = React.useState('')
  const free = MAX_RIVALS - picked.length
  return (
    <div className="grid w-full max-w-[760px] gap-4">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {picked.map((u, i) => {
          const r = lookup(u)
          return (
            <li key={u} className="group relative grid min-w-0 justify-items-center gap-1.5 rounded-[22px] border border-[var(--line)] bg-[var(--bg)] p-4 text-center animate-in fade-in zoom-in-95 fill-mode-both" style={{ animationDelay: `${i * 70}ms` }}>
              {!locked && <button type="button" aria-label={`Remove ${u}`} onClick={() => onRemove(u)} className="absolute right-2 top-2 grid size-7 place-items-center rounded-full text-[16px] text-[var(--mute)] transition-colors hover:bg-[var(--stage)] hover:text-[var(--ink)]">×</button>}
              <Avatar src={r?.avatar} name={u} size={56} />
              <b className="w-full truncate text-[14px]">{r?.full_name || `@${u}`}</b>
              <span className="w-full truncate text-[12px] text-[var(--mute)]">{r?.followers != null ? compactNum(r.followers) : `@${u}`}</span>
            </li>
          )
        })}
        {!locked && Array.from({ length: free }, (_, i) => (
          <li key={`free${i}`}>
            <button type="button" onClick={() => setAdding(true)} className="grid h-full min-h-[132px] w-full place-items-center rounded-[22px] border border-dashed border-[var(--line2)] text-[var(--mute)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]">
              <Icon name="plus" />
            </button>
          </li>
        ))}
      </ul>
      {!locked && adding && free > 0 && (
        <div className="flex flex-wrap items-center gap-2 animate-in fade-in slide-in-from-top-1">
          {spare.slice(0, 6).map((s) => (
            <button key={s.username} type="button" onClick={() => onAdd(s.username)} className="chip inline-flex items-center gap-2 !pl-1">
              <Avatar src={s.avatar} name={s.username} size={24} />{s.full_name || `@${s.username}`}
            </button>
          ))}
          <input autoFocus value={handle} onChange={(e) => setHandle(e.target.value.replace(/^@/, '').trim())} placeholder="@handle"
            onKeyDown={(e) => { if (e.key === 'Enter' && handle) { onAdd(handle.toLowerCase()); setHandle('') } }}
            className="h-9 w-36 rounded-full border border-[var(--line2)] bg-transparent px-3 text-[14px] outline-none focus:border-[var(--ink)]" autoCapitalize="off" spellCheck={false} />
        </div>
      )}
    </div>
  )
}
