'use client'

/** /competitors: pick rivals, build (agent-waypoints with the real job steps), then share of voice. */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ssApi, compactNum, SsCreditsError, type CompetitorsResponse, type RivalSuggestion } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { ActionButton, AgentWaypoints, ToggleSave, ssToast, type WaypointsApi } from '../mf'
import { Avatar, CreditsShort, ErrorState, Icon, ModuleGate, SectionTitle, UpsellCard, useOverview, useSsInvalidate, Write } from '../ui'

const BUILD_COST = 150
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function CompetitorsModule() {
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
  if (data.state === 'ready' && !building) return <Ready data={data} />
  return <Build data={data} onBuilding={setBuilding} onDone={() => { setBuilding(false); q.refetch() }} />
}

/* ── build flow ────────────────────────────────────────────────────────── */

function Build({ data, onBuilding, onDone }: { data: CompetitorsResponse; onBuilding: (b: boolean) => void; onDone: () => void }) {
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

/* ── results ───────────────────────────────────────────────────────────── */

function Ready({ data }: { data: CompetitorsResponse }) {
  const [grown, setGrown] = React.useState(false)
  React.useEffect(() => { const t = setTimeout(() => setGrown(true), 80); return () => clearTimeout(t) }, [])
  const max = Math.max(1, ...data.share_of_voice.map((s) => s.share_pct))
  const top = [...data.rivals].sort((a, b) => (b.creators_per_month ?? 0) - (a.creators_per_month ?? 0))[0]
  const [list, setList] = React.useState<Set<string>>(new Set())

  return (
    <div className="grid gap-8">
      <section className="stage grid gap-6 p-4 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="card p-5 sm:p-7">
          <h2 className="text-[22px] font-bold">Share of voice{data.month_label ? `, ${data.month_label}` : ''}</h2>
          <p className="mt-1 text-[14px] text-[var(--mute)]">Creator posts about each brand{data.scope_label ? `, ${data.scope_label}` : ''}</p>
          <div className="mt-5 grid h-[240px] items-end gap-2 sm:h-[270px] sm:gap-3" style={{ gridTemplateColumns: `repeat(${data.share_of_voice.length}, minmax(0,1fr))` }}>
            {data.share_of_voice.map((s) => (
              <div key={s.username} className="grid justify-items-center gap-2 self-end" title={`${s.label} ${s.share_pct}%`}>
                <small className="text-[13px] font-bold">{s.share_pct}%</small>
                <i className="block w-full rounded-[10px_10px_4px_4px] transition-[height] duration-[1200ms] ease-[cubic-bezier(.2,.8,.2,1)]"
                  style={{ height: grown ? `${(s.share_pct / max) * 170}px` : 0, background: s.is_you ? 'var(--lime)' : s === data.share_of_voice.filter((x) => !x.is_you)[0] ? 'var(--ink)' : 'var(--bar)' }} />
                <Avatar src={s.logo} name={s.label} size={40} className="shadow-[0_0_0_1px_var(--line)]" />
                <span className="max-w-full truncate text-[11px] font-semibold text-[var(--mute)]">{s.label}</span>
              </div>
            ))}
          </div>
          {data.gaps[0] && <div className="mt-5 flex items-center gap-2.5 rounded-[18px] bg-[var(--stage)] p-4 text-[15px] font-semibold"><Icon name="spark" />{data.gaps[0]}</div>}
        </div>
        <div className="grid content-start gap-4">
          {top && (
            <UpsellCard moment="competitor_gap" eyebrow="Competitors, a rival gap" icon="chart"
              title={`${top.full_name || top.username} books ${top.creators_per_month ?? top.creators_count ?? 'several'} creators a month. Match them?`}
              line={`${data.their_creators.length} of their creators are in our database.`} cta="Book creators with us" doneLabel="We will call you"
              payload={{ rival: top.username }} />
          )}
          {data.gaps.slice(1).map((g) => (
            <div key={g} className="card flex items-start gap-3 p-5 text-[15px] font-semibold"><Icon name="target" />{g}</div>
          ))}
          {data.updated_at && <p className="px-1 text-[13px] text-[var(--mute)]">Updated {new Date(data.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}. Refreshes weekly while tracking is on.</p>}
        </div>
      </section>

      <section>
        <SectionTitle title="Your rivals" sub="One card each: who they are, how often they post, how many creators they use" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.rivals.map((r) => (
            <article key={r.username} className="card grid gap-4 p-5">
              <div className="flex items-center gap-3">
                <Avatar src={r.logo} name={r.username} size={48} className="shadow-[0_0_0_1px_var(--line)]" />
                <div className="min-w-0">
                  <div className="truncate text-[17px] font-bold">{r.full_name || r.username}</div>
                  <div className="text-[13px] text-[var(--mute)]">@{r.username} · {compactNum(r.followers)} followers</div>
                </div>
              </div>
              <dl className="grid grid-cols-3 gap-2">
                <Stat k="posts a week" v={r.posts_per_week != null ? String(r.posts_per_week) : '–'} />
                <Stat k="creators" v={r.creators_count != null ? String(r.creators_count) : '–'} />
                <Stat k="rehired" v={r.rehire_rate != null ? `${Math.round(r.rehire_rate * 100)}%` : '–'} />
              </dl>
              {r.top_posts && r.top_posts.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {r.top_posts.slice(0, 3).map((p) => (
                    <a key={p.shortcode} href={`https://www.instagram.com/p/${p.shortcode}/`} target="_blank" rel="noreferrer" className="overflow-hidden rounded-xl bg-[var(--stage)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.thumb ? <img src={p.thumb} alt="" className="aspect-[4/5] w-full object-cover" loading="lazy" /> : <div className="aspect-[4/5]" />}
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="Their creators, in our database" sub="Shortlist any of them. Shortlisting is free." />
        {data.their_creators.length === 0 ? <p className="rounded-[20px] bg-[var(--stage)] p-6 text-[15px] text-[var(--mute)]">None of their creators are in our database yet.</p> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.their_creators.map((c) => (
              <div key={c.id} className="card flex items-center gap-3 p-4">
                <Avatar src={c.avatar} name={c.username} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-semibold">@{c.username}</div>
                  <div className="truncate text-[13px] text-[var(--mute)]">{compactNum(c.followers)} · posts for {c.brands.join(', ')}</div>
                </div>
                <Write><ToggleSave saveLabel="Shortlist" savedLabel="Shortlisted" on={list.has(c.id)}
                  onChange={async (on: boolean) => {
                    setList((l) => { const n = new Set(l); on ? n.add(c.id) : n.delete(c.id); return n })
                    if (on) { try { await ssApi.match.shortlist([c.id]); ssToast(`@${c.username} shortlisted`) } catch { ssToast('Could not shortlist') } }
                  }} /></Write>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-2xl bg-[var(--stage)] p-3">
      <dd className="disp text-[22px] font-extrabold leading-none">{v}</dd>
      <dt className="mt-1 text-[12px] font-semibold text-[var(--mute)]">{k}</dt>
    </div>
  )
}
