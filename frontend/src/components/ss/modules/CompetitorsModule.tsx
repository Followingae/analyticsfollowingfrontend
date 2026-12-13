'use client'

/** /competitors: pick rivals, build (agent-waypoints with the real job steps), then share of voice. */
import { useReviewState } from '../review/registry'
import { CompetitorsReview } from '../report/ModuleStates'
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ssApi, compactNum, SsCreditsError, type CompetitorsResponse, type RivalSuggestion } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { ActionButton, AgentWaypoints, ssToast, type WaypointsApi } from '../mf'
import { CompetitorsOverview } from './competitors/CompetitorsOverview'
import { Avatar, CreditsShort, ErrorState, Icon, ModuleGate, useOverview, useSsInvalidate, Write } from '../ui'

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
  const ov = useOverview()
  const invalidate = useSsInvalidate()
  const [picked, setPicked] = React.useState<Set<string>>(new Set())
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const [extra, setExtra] = React.useState('')
  const card = React.useRef<WaypointsApi | null>(null)
  const [api, setApi] = React.useState<WaypointsApi | null>(null)
  const running = React.useRef(false)
  const [width, setWidth] = React.useState<number | undefined>(undefined)

  React.useEffect(() => { if (window.innerWidth < 520) setWidth(Math.min(460, window.innerWidth - 56)) }, [])

  // Preselect the top five suggestions once.
  React.useEffect(() => {
    if (sug.data && picked.size === 0) setPicked(new Set(sug.data.items.slice(0, 5).map((s) => s.username)))
  }, [sug.data]) // eslint-disable-line react-hooks/exhaustive-deps

  const follow = React.useCallback(async (w: WaypointsApi) => {
    // Mirror the server's job into the card until it is ready.
    const logged = new Set<string>()
    for (let i = 0; i < 120; i++) {
      const r = await ssApi.competitors.get().catch(() => null)
      const steps = r?.job?.steps || []
      for (const s of steps) {
        if (s.state === 'running' && !logged.has(`r:${s.label}`)) { logged.add(`r:${s.label}`); w.step(s.label) }
        if (s.state === 'done' && !logged.has(`d:${s.label}`)) { logged.add(`d:${s.label}`); w.log(s.log || s.label, s.meta || 'done') }
      }
      if (!r || r.state === 'ready' || r.job?.state === 'done') break
      if (r.job?.state === 'failed') { w.log('Something went wrong. Nothing more will be charged.', 'stopped'); break }
      await wait(2000)
    }
    w.done()
  }, [])

  // A build already running on the server (page reloaded mid-way): follow it.
  React.useEffect(() => {
    if (data.state !== 'building' || running.current || !api) return
    running.current = true
    const w = api
    w.begin('Building your competitor list', (data.job?.steps || []).map((s) => s.label))
    follow(w).then(onDone)
  }, [data.state, follow, onDone, api]) // eslint-disable-line react-hooks/exhaustive-deps

  const items: RivalSuggestion[] = sug.data?.items || []
  const toggle = (u: string) => setPicked((p) => {
    const n = new Set(p)
    if (n.has(u)) n.delete(u); else if (n.size < 8) n.add(u); else ssToast('Up to 8 rivals')
    return n
  })

  const start = async () => {
    const w = card.current
    const usernames = [...picked]
    if (usernames.length < 3) { ssToast('Pick at least 3 rivals'); throw new Error('few') }
    if (!w) throw new Error('not ready')
    running.current = true
    onBuilding(true)
    const balance = ov.data?.credits.balance ?? 0
    w.begin('Build your competitor list', ['Confirm credits', 'Pull their posts', 'Find their creators', 'Write the read'])
    w.step('Confirming')
    const ok = await w.confirm(`Use ${BUILD_COST} credits? You have ${balance}.`, { meta: String(BUILD_COST) })
    if (!ok) { w.log('Nothing spent', '0'); w.done(); running.current = false; onBuilding(false); return }
    try {
      await ssApi.competitors.build(usernames)
    } catch (e) {
      if (e instanceof SsCreditsError) setShort(e)
      w.log(e instanceof Error ? e.message : 'Could not start', 'stopped'); w.done(); running.current = false; onBuilding(false)
      throw e
    }
    w.log(`Tracking ${usernames.length} rivals`, `${BUILD_COST} credits`)
    invalidate()
    await follow(w)
    running.current = false
    onDone()
  }

  return (
    <div className="grid gap-6">
      {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
      <section className="stage grid items-start gap-6 p-4 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="card grid gap-4 p-5 sm:p-6">
          <div>
            <h2 className="text-[24px] font-bold leading-tight">{data.state === 'building' ? 'Building your list' : 'Who are you up against?'}</h2>
            <p className="mt-1 text-[14px] text-[var(--mute)]">
              {data.state === 'building' ? 'We are pulling their posts and creators. This takes a few minutes; you can leave this page.' : 'Brands in your category and city with an audience like yours. Pick 3 to 8.'}
            </p>
          </div>
          {data.state === 'none' && (sug.isLoading ? <div className="grid gap-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div>
            : sug.isError ? <ErrorState title="Suggestions did not load" error={sug.error} onRetry={() => sug.refetch()} />
              : (
                <>
                  <ul className="grid gap-2">
                    {items.map((s) => {
                      const on = picked.has(s.username)
                      return (
                        <li key={s.username}>
                          <label className={cn('flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-colors', on ? 'border-[var(--ink)] bg-[var(--lime2)]' : 'border-[var(--line)]')}>
                            <input type="checkbox" className="size-4 accent-[var(--ink)]" checked={on} onChange={() => toggle(s.username)} />
                            <Avatar src={s.avatar} name={s.username} size={40} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[15px] font-semibold">{s.full_name || `@${s.username}`}</span>
                              <span className="block truncate text-[13px] text-[var(--mute)]">@{s.username}{s.followers != null && ` · ${compactNum(s.followers)}`}{s.category && ` · ${s.category}`}</span>
                            </span>
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                  <div className="flex items-center gap-2">
                    <span className="flex h-11 flex-1 items-center rounded-full border border-[var(--line)] px-4 text-[15px] focus-within:border-[var(--ink)]">
                      <span className="text-[var(--mute)]">@</span>
                      <input value={extra} onChange={(e) => setExtra(e.target.value.replace(/^@/, '').trim())} placeholder="add another brand"
                        onKeyDown={(e) => { if (e.key === 'Enter' && extra) { toggle(extra); setExtra('') } }}
                        className="h-full w-full bg-transparent pl-1 outline-none" autoCapitalize="off" spellCheck={false} />
                    </span>
                  </div>
                  {[...picked].filter((u) => !items.some((i) => i.username === u)).length > 0 && (
                    <div className="flex flex-wrap gap-2">{[...picked].filter((u) => !items.some((i) => i.username === u)).map((u) => (
                      <button key={u} type="button" className="chip" onClick={() => toggle(u)}>@{u} <Icon name="plus" className="!size-3.5 rotate-45" /></button>
                    ))}</div>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <Write><ActionButton label={`Build my list, ${BUILD_COST} credits`} busyLabel="Building" doneLabel="Built" icon="check" resetAfter={0} onAction={start} /></Write>
                    <span className="text-[13px] text-[var(--mute)]">{picked.size} picked. Then 100 credits a month to track weekly.</span>
                  </div>
                </>
              ))}
        </div>
        <div className="grid justify-items-center">
          <AgentWaypoints width={width} onReady={(a: WaypointsApi) => { card.current = a; setApi(a) }} />
        </div>
      </section>
    </div>
  )
}
