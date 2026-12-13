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

  /* Not built yet: the agent shows how it found each rival, then asks. */
  const pickedRef = React.useRef(picked); pickedRef.current = picked
  const [found, setExtraRivals] = React.useState<Record<string, RivalSuggestion>>({})
  const [swapping, setSwapping] = React.useState<string | null>(null)
  const nameOf = (u: string) => (found[u] || items.find((i) => i.username === u))?.full_name || `@${u}`
  const extraRef = React.useRef(found); extraRef.current = found
  const nm = (u: string) => (extraRef.current[u] || items.find((i) => i.username === u))?.full_name || `@${u}`

  /* Everything happens in the agent card: confirm, replace by brand name, add. */
  const introduce = async (w: WaypointsApi, list: RivalSuggestion[]) => {
    w.begin('Find your rivals', ['Find brands like you', 'Confirm your rivals', 'Confirm credits', 'Read their posts', 'Find their creators', 'Compare with you'])
    w.step('Finding')
    for (const r of list.slice(0, MAX_RIVALS)) w.log(`${r.full_name || '@' + r.username}${r.reason ? ': ' + r.reason.toLowerCase() : ''}`, r.followers != null ? compactNum(r.followers) : '')
    w.step('Confirm your rivals')
    const find = async (name: string): Promise<RivalSuggestion | null> => {
      try { const r = await ssApi.competitors.resolve(name); w.log(`Found ${r.best.full_name || name}: @${r.best.username}`, r.best.followers != null ? compactNum(r.best.followers) : ''); return r.best }
      catch (e) { w.log(e instanceof Error ? e.message : `Could not find ${name}`, ''); return null }
    }
    for (;;) {
      const cur = [...pickedRef.current]
      const opts = ['Track them', ...cur.map((u) => `Replace ${nm(u)}`)]
      const a = await w.ask(cur.length ? `Track these ${cur.length}?` : 'Which brands are your rivals?', cur.length ? opts : [],
        { other: cur.length < MAX_RIVALS ? 'Add a brand' : false as never, placeholder: 'Brand name, e.g. Domino\'s' })
      if (a === 'Track them') { go(); return }
      const rep = cur.find((u) => a === `Replace ${nm(u)}`)
      if (rep) {
        setSwapping(rep)
        const n = await w.ask(`Who instead of ${nm(rep)}?`, [], { other: 'Brand name', placeholder: 'Brand name, e.g. Domino\'s' })
        const hit = n ? await find(n) : null
        setSwapping(null)
        if (hit) { setExtraRivals((x) => ({ ...x, [hit.username]: hit })); setPicked((p) => { const s2 = new Set([...p].map((u) => (u === rep ? hit.username : u))); return s2 }) }
        await wait(50); continue
      }
      const hit = await find(a)
      if (hit) { setExtraRivals((x) => ({ ...x, [hit.username]: hit })); setPicked((p) => new Set([...p, hit.username].slice(0, MAX_RIVALS))) }
      await wait(50)
    }
  }
  const go = () => { if (pickedRef.current.size < 1) { ssToast('Pick at least one rival'); return } agentRef.current = null; setBusy(true); onBuilding(true) }
  const introduced = React.useRef(false)

  const lookup = (u: string) => found[u] || items.find((i) => i.username === u)
  const card = (agent: React.ReactNode) => (
    <div className="grid w-full max-w-[460px]">
      <ul className="flex items-start justify-center gap-4 rounded-t-[22px] border border-b-0 border-[var(--line)] bg-[var(--bg)] px-4 pb-8 pt-4">
        {[...picked].map((u, i) => {
          const r = lookup(u)
          return (
            <li key={u} className={cn('grid w-[72px] justify-items-center gap-1 text-center transition-all duration-300 animate-in fade-in zoom-in-90 fill-mode-both', swapping === u && 'scale-90 opacity-40')} style={{ animationDelay: `${i * 70}ms` }}>
              <Avatar src={r?.avatar} name={u} size={44} className="ring-2 ring-[var(--bg)]" />
              <span className="w-full truncate text-[11px] font-semibold">{r?.full_name || nameOf(u)}</span>
            </li>
          )
        })}
      </ul>
      <div className="relative z-10 -mt-4 grid justify-items-center">{agent}</div>
    </div>
  )
  if (busy) {
    return (
      <section className="stage grid justify-items-center gap-6 p-6 sm:p-10">
        {card(<AgentWaypoints key="run" onReady={(w: WaypointsApi) => { if (!agentRef.current) { agentRef.current = w; runAgent(w) } }} />)}
      </section>
    )
  }
  return (
      <div className="grid gap-6">
        {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
        <section className="stage grid justify-items-center gap-6 p-6 sm:p-10">
          {sug.isError ? <ErrorState title="Suggestions did not load" error={sug.error} onRetry={() => sug.refetch()} />
            : !sug.data ? <Skeleton className="h-[420px] w-full max-w-[460px] rounded-[22px]" />
              : card(<AgentWaypoints key="intro" onReady={(w: WaypointsApi) => { if (!introduced.current) { introduced.current = true; introduce(w, items) } }} />)}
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

