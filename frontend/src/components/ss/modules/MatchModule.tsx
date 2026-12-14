'use client'

import { useReviewState } from '../review/registry'
import { MatchReview } from '../report/ModuleStates'
import { fmtPct } from '@/components/ss/depth/charts'
/**
 * /match: Creator Match. The brief (with filters), then the ranking seen working (creators reveal
 * as they rank), then the booster-pack reveal and the results as cards or a table. Every creator
 * opens its deep dive and can go into the selection tray; compare up to four side by side.
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Check, Columns3, History, SlidersHorizontal, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ss/mf/Panel'
import { depthApi, followJob, type Job } from '@/services/ssDepth'
import { SsCreditsError, type MatchResult } from '@/services/ssApi'
import {
  matchApi, creatorHref, BAND_LABEL, BUDGET_LABEL, GOAL_LABEL, PRICE_LABEL,
  type Brief, type Budget, type FollowerBand, type Goal, type MatchItem, type MatchJobResult, type PriceBandKey,
} from '@/services/ssMatch'
import { dirham, selectionApi, TRAY_KEY } from '@/services/ssSelection'
import { ActionButton, AgentWaypoints, BoosterPack, Segmented, SwitchRow, ssToast, type WaypointsApi } from '../mf'
import { creatorCardImage } from '../canvasCards'
import { useIsDark } from '../mf/theme'
import { ExportMenu, SortTable, type Col } from '../depth/kit'
import { fmtNum, useNarrow } from '../depth/charts'
import { Avatar, CreditsShort, ModuleGate, handleSsError, ssFont, useReadOnly, useSsInvalidate, Write } from '../ui'
import { SelectToggle } from '../selection/SelectionTray'
import { reportPath } from '../report/intel'

const PLACES = ['All UAE', 'Dubai', 'Abu Dhabi', 'Sharjah', 'Saudi Arabia']
const LANGS = ['Any', 'English', 'Arabic', 'Both']
const GENDERS = ['Any', 'Women', 'Men']
const ANY = 'Any'

export function MatchModule() {
  const review = useReviewState('match')
  if (review) return <MatchReview state={review} />
  return <ModuleGate moduleKey="match">{() => <MatchBody />}</ModuleGate>
}

type Phase = { k: 'brief' } | { k: 'running'; job: string } | { k: 'results'; id: string }

function MatchBody() {
  const params = useSearchParams()
  const readOnly = useReadOnly()
  const saved = useQuery({ queryKey: ['ss', 'v2', 'match', 'searches'], queryFn: matchApi.searches, staleTime: 60_000 })
  const [brief, setBrief] = React.useState<Brief>(() => ({
    goal: 'awareness', budget_band: '5k_20k', location: 'Dubai', niche: '',
    from_mentions: params?.get('from') === 'mentions', from_competitor: params?.get('competitor') || null,
  }))
  const [phase, setPhase] = React.useState<Phase | null>(null)
  /* ?handles= (from the audit's Rebook move): put those creators straight into the selection, so Get pricing works at once. */
  const qc = useQueryClient()
  React.useEffect(() => {
    const ids = (params?.get('ids') || params?.get('handles') || '').split(',').filter(Boolean)
    if (!ids.length || readOnly) return
    selectionApi.add(ids, 'account').then((t) => qc.setQueryData(TRAY_KEY, t)).catch(() => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // Open the search asked for, else the newest one, else the brief.
  React.useEffect(() => {
    if (phase || !saved.data) return
    const want = params?.get('search') || (params?.get('new') || params?.get('competitor') || params?.get('from') || params?.get('slot') || params?.get('driver') || params?.get('like') || params?.get('handles') ? null : saved.data.items[0]?.id)
    setPhase(want ? { k: 'results', id: want } : { k: 'brief' })
  }, [saved.data]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div className="flex flex-wrap items-center gap-2">
        {phase?.k === 'results' && !readOnly && <button type="button" onClick={() => setPhase({ k: 'brief' })} className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)]"><SlidersHorizontal className="size-4" />New search</button>}
        <SavedMenu items={saved.data?.items || []} current={phase?.k === 'results' ? phase.id : null} onOpen={(id) => setPhase({ k: 'results', id })} />
        <Link href="/match/requests" className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] px-4 text-[13px] font-semibold">Pricing requests<ArrowRight className="size-4" /></Link>
      </div>
      {!phase ? <Skeleton className="h-[420px] rounded-[28px]" />
        : phase.k === 'brief' ? <BriefForm brief={brief} setBrief={setBrief} slot={params?.get('slot')} format={params?.get('format')} why={params?.get('why')} like={params?.get('like')} handles={params?.get('handles')} onStarted={(job) => setPhase({ k: 'running', job })} />
          : phase.k === 'running' ? <Running jobId={phase.job} brief={brief} onDone={(id) => { saved.refetch(); setPhase({ k: 'results', id }) }} onBack={() => setPhase({ k: 'brief' })} />
            : <Results id={phase.id} />}
    </div>
  )
}

function SavedMenu({ items, current, onOpen }: { items: { id: string; name?: string | null; query: Partial<Brief>; results_count: number; created_at: string }[]; current: string | null; onOpen: (id: string) => void }) {
  const [open, setOpen] = React.useState(false)
  if (!items.length) return null
  const label = (s: typeof items[number]) => s.name || [GOAL_LABEL[s.query.goal as Goal], s.query.location, s.query.niche].filter(Boolean).join(', ')
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[13px] font-semibold"><History className="size-4" />Your searches, {items.length}</button>
      {open && (
        <ul className="absolute left-0 top-12 z-30 grid w-[300px] gap-1 rounded-[20px] border border-[var(--line)] bg-[var(--bg)] p-2 shadow-xl animate-in fade-in zoom-in-95">
          {items.map((s) => (
            <li key={s.id}><button type="button" onClick={() => { onOpen(s.id); setOpen(false) }} className={cn('grid w-full gap-0.5 rounded-2xl px-3 py-2 text-left hover:bg-[var(--stage)]', current === s.id && 'bg-[var(--stage)]')}>
              <b className="truncate text-[13px]">{label(s)}</b>
              <span className="text-[11px] text-[var(--mute)]">{s.results_count} creators, {new Date(s.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ── the brief ─────────────────────────────────────────────────────────── */

function Chips<T extends string>({ value, options, onChange }: { value: T; options: Record<T, string>; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(options) as T[]).map((k) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}
          className={cn('h-10 rounded-full border px-4 text-[13px] font-semibold transition-colors', value === k ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] hover:border-[var(--ink)]')}>{options[k]}</button>
      ))}
    </div>
  )
}

function BriefForm({ brief, setBrief, slot, format, why, like, handles, onStarted }: { brief: Brief; setBrief: (b: Brief) => void; slot?: string | null; format?: string | null; why?: string | null; like?: string | null; handles?: string | null; onStarted: (job: string) => void }) {
  const [more, setMore] = React.useState(false)
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const invalidate = useSsInvalidate()
  const set = (p: Partial<Brief>) => setBrief({ ...brief, ...p })
  const n = [brief.follower_band, brief.er_min, brief.language, brief.gender, brief.price_band, brief.worked_with_rivals, brief.posted_about_you].filter((x) => x != null && x !== false).length
  const start = async () => {
    try { const r = await matchApi.start({ ...brief, niche: brief.niche || null }); invalidate(); onStarted(r.job_id) } catch (e) { handleSsError(e, setShort); throw e }
  }
  return (
    <section className="card grid gap-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="disp text-[28px] font-extrabold leading-tight">What do you need creators for?</h2>
          <p className="mt-1 text-[14px] text-[var(--mute)]">We rank the active creators in our database by fit, with the reasons. 10 credits a search, charged only when the shortlist is ready.</p>
        </div>
        <span className="flex flex-wrap gap-2">
          {brief.from_competitor && <span className="chip l">Starting from @{brief.from_competitor}&rsquo;s creators</span>}
          {brief.from_mentions && <span className="chip l">Starting from your mentions</span>}
          {slot && <span className="chip l">For a planned {format || 'post'}</span>}
          {why && <span className="chip l">Creators who do this: {why}</span>}
          {handles && <span className="chip l" data-rebook>Selected for pricing: {handles.split(',').map((h) => '@' + h).join(', ')}</span>}
          {like === 'tagged' && <span className="chip l">Like the creators who already tag you</span>}
          {like && like !== 'tagged' && <span className="chip l">To boost your post</span>}
        </span>
      </div>
      <div className="grid gap-2"><span className="text-[13px] font-semibold text-[var(--mute)]">Goal</span><Chips value={brief.goal} options={GOAL_LABEL} onChange={(goal) => set({ goal })} /></div>
      <div className="grid gap-2"><span className="text-[13px] font-semibold text-[var(--mute)]">Budget for the campaign</span><Chips value={brief.budget_band} options={BUDGET_LABEL} onChange={(budget_band: Budget) => set({ budget_band })} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-[13px] font-semibold text-[var(--mute)]">Where
          <select value={brief.location || 'All UAE'} onChange={(e) => set({ location: e.target.value })} className="h-11 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[14px] text-[var(--ink)]">{PLACES.map((p) => <option key={p}>{p}</option>)}</select></label>
        <label className="grid gap-2 text-[13px] font-semibold text-[var(--mute)]">Niche
          <input value={brief.niche || ''} onChange={(e) => set({ niche: e.target.value })} placeholder="Food, family, fitness" className="h-11 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[14px] text-[var(--ink)] outline-none focus:border-[var(--ink)]" /></label>
      </div>
      <button type="button" onClick={() => setMore(!more)} className="inline-flex items-center gap-2 justify-self-start text-[14px] font-semibold"><SlidersHorizontal className="size-4" />{more ? 'Fewer filters' : 'More filters'}{n ? <span className="chip l !h-6">{n} on</span> : null}</button>
      {more && (
        <div className="stage grid gap-5 p-4 sm:p-6 animate-in fade-in slide-in-from-top-1">
          <div className="grid gap-2"><span className="text-[13px] font-semibold text-[var(--mute)]">Followers</span>
            <Chips value={(brief.follower_band || ANY) as FollowerBand | 'Any'} options={{ Any: 'Any size', ...BAND_LABEL } as Record<FollowerBand | 'Any', string>} onChange={(v) => set({ follower_band: v === 'Any' ? null : v })} /></div>
          <div className="grid gap-2"><span className="text-[13px] font-semibold text-[var(--mute)]">Price per Reel with us</span>
            <Chips value={(brief.price_band || ANY) as PriceBandKey | 'Any'} options={{ Any: 'Any price', ...PRICE_LABEL } as Record<PriceBandKey | 'Any', string>} onChange={(v) => set({ price_band: v === 'Any' ? null : v })} /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-[13px] font-semibold text-[var(--mute)]">Engagement at least
              <span className="flex items-center gap-3"><input type="range" min={0} max={8} step={0.5} value={brief.er_min ?? 0} onChange={(e) => set({ er_min: +e.target.value || null })} className="flex-1 accent-[var(--ink)]" /><b className="w-10 text-right text-[var(--ink)]">{brief.er_min ? `${brief.er_min}%` : 'Any'}</b></span></label>
            <div className="grid gap-2 text-[13px] font-semibold text-[var(--mute)]">Language<div className="min-w-0 max-w-full flex-1"><Segmented options={LANGS} value={brief.language || ANY} onChange={(v: string) => set({ language: v === ANY ? null : v })} /></div></div>
            <div className="grid gap-2 text-[13px] font-semibold text-[var(--mute)]">Creator<div className="min-w-0 max-w-full flex-1"><Segmented options={GENDERS} value={brief.gender === 'female' ? 'Women' : brief.gender === 'male' ? 'Men' : ANY} onChange={(v: string) => set({ gender: v === 'Women' ? 'female' : v === 'Men' ? 'male' : null })} /></div></div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <SwitchRow label="Has worked with my rivals" on={!!brief.worked_with_rivals} onChange={(on: boolean) => set({ worked_with_rivals: on || null })} />
            <SwitchRow label="Has posted about us" on={!!brief.posted_about_you} onChange={(on: boolean) => set({ posted_about_you: on || null })} />
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-5">
        <Write><ActionButton label="Find creators, 10 credits" busyLabel="Starting" doneLabel="Started" icon="check" tone="lime" resetAfter={0} onAction={start} /></Write>
        <span className="text-[13px] text-[var(--mute)]">Then select the ones you like and get their prices, free.</span>
      </div>
      {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
    </section>
  )
}

/* ── ranking, seen working ─────────────────────────────────────────────── */

function Running({ jobId, brief, onDone, onBack }: { jobId: string; brief: Brief; onDone: (searchId: string) => void; onBack: () => void }) {
  const api = React.useRef<WaypointsApi | null>(null)
  const [ready, setReady] = React.useState(false)
  const [job, setJob] = React.useState<Job<MatchItem, MatchJobResult> | null>(null)
  const narrow = useNarrow()
  React.useEffect(() => {
    if (!ready) return
    const c = new AbortController(); const seen = new Set<string>(); const logged = new Set<string>(); let begun = false
    followJob<MatchItem, MatchJobResult>(jobId, (j) => {
      setJob(j)
      const a = api.current; if (!a) return
      if (!begun) { a.begin('Matching creators', j.steps.map((x) => x.label)); begun = true }
      for (const st of j.steps) {
        if (st.state !== 'todo' && !seen.has(st.key)) { seen.add(st.key); a.step(st.label) }
        if (st.detail && !logged.has(st.key + st.detail)) { logged.add(st.key + st.detail); a.log(st.detail) }
      }
      if (j.status === 'done') { a.done(); setTimeout(() => onDone(j.result!.search_id), 1400) }
    }, c.signal).catch(() => { /* left */ })
    return () => c.abort()
  }, [ready, jobId]) // eslint-disable-line react-hooks/exhaustive-deps
  const items = job?.partial || []
  const failed = job?.status === 'failed' || job?.status === 'cancelled'
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
      <aside className="card grid min-w-0 gap-4 overflow-hidden p-5 lg:sticky lg:top-6">
        <div className="grid gap-1">
          <span className="text-[13px] font-semibold text-[var(--mute)]">{failed ? 'Stopped, nothing charged' : 'Working'}</span>
          <b className="disp text-[24px] font-extrabold leading-tight">{items.length ? `${items.length} creators so far` : 'Reading your brief'}</b>
          <span className="text-[12px] text-[var(--mute)]">{GOAL_LABEL[brief.goal]}, {BUDGET_LABEL[brief.budget_band]}, {brief.location}{brief.niche ? `, ${brief.niche}` : ''}</span>
        </div>
        <AgentWaypoints onReady={(a: WaypointsApi) => { api.current = a; setReady(true) }} className="min-h-[280px]" width={narrow ? 300 : 352} />
        {failed ? <ActionButton label="Back to the brief" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={onBack} />
          : <button type="button" onClick={async () => { await depthApi.jobs.cancel(jobId).catch(() => null); onBack() }} className="h-11 rounded-full border border-[var(--line)] text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Cancel, no credits used</button>}
      </aside>
      <section className="card grid content-start gap-4 p-5" aria-label="Creators, revealed as they rank">
        <b className="text-[16px]">Your shortlist, ranking</b>
        <ol className="grid gap-2 sm:grid-cols-2">
          {items.map((c, i) => (
            <li key={c.pid || c.username} className="flex items-center gap-3 rounded-2xl bg-[var(--stage)] p-3 animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-500 fill-mode-both" style={{ animationDelay: `${(i % 4) * 120}ms` }}>
              <span className="w-6 text-center text-[13px] font-bold text-[var(--mute)]">{i + 1}</span>
              <Avatar src={c.avatar} name={c.username} size={40} />
              <span className="min-w-0 flex-1"><b className="block truncate text-[14px]">@{c.username}</b><span className="text-[12px] text-[var(--mute)]">{fmtNum(c.followers)}, {c.location}</span></span>
              <span className="rounded-full bg-[var(--lime)] px-2.5 py-1 text-[12px] font-bold text-[#111]">{fmtPct(c.brand_fit_pct)}</span>
            </li>
          ))}
          {job?.status !== 'done' && !failed && Array.from({ length: items.length ? 2 : 4 }, (_, k) => <li key={`s${k}`}><Skeleton className="h-[64px] rounded-2xl" /></li>)}
        </ol>
      </section>
    </div>
  )
}

/* ── results ───────────────────────────────────────────────────────────── */

const asCard = (m: MatchItem): MatchResult => ({ id: m.profile_id || m.username, username: m.username, full_name: m.full_name, avatar: m.avatar, followers: m.followers,
  location: m.location, niche: m.categories[0] || null, score: m.brand_fit_pct, reasons: m.reasons, sell_price_cents: m.price?.from_cents ?? null })

function Results({ id }: { id: string }) {
  const q = useQuery({ queryKey: ['ss', 'v2', 'match', 'search', id], queryFn: () => matchApi.search(id), staleTime: 300_000 })
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const dark = useIsDark()
  const [cards, setCards] = React.useState<string[]>([])
  const [view, setView] = React.useState('Cards')
  const [cmp, setCmp] = React.useState<string[]>([])
  const [cmpOpen, setCmpOpen] = React.useState(false)
  const items = q.data?.items || []
  React.useEffect(() => {
    if (!items.length) return
    let dead = false
    Promise.all(items.slice(0, 5).map((r, i) => creatorCardImage(asCard(r), i, dark))).then((imgs) => { if (!dead) setCards(imgs.reverse()) })
    return () => { dead = true }
  }, [q.data, dark]) // eslint-disable-line react-hooks/exhaustive-deps
  if (q.isLoading) return <Skeleton className="h-[600px] rounded-[28px]" />
  if (q.isError) return <p className="rounded-[24px] bg-[var(--stage)] p-8 text-[15px] text-[var(--mute)]">This search did not load.</p>
  if (!items.length) return <p className="rounded-[24px] bg-[var(--stage)] p-8 text-center text-[16px] text-[var(--mute)]">No active creator fits all of that. Try a wider place, budget or fewer filters.</p>
  const toggleCmp = (k: string) => setCmp((c) => (c.includes(k) ? c.filter((x) => x !== k) : c.length >= 4 ? (ssToast('Compare up to 4'), c) : [...c, k]))
  const bookable = items.filter((x) => x.profile_id)
  const cols: Col<MatchItem>[] = [
    { key: 'who', label: 'Creator', render: (c) => <Link href={creatorHref(c.username)} className="flex items-center gap-2.5"><Avatar src={c.avatar} name={c.username} size={34} /><span className="min-w-0"><b className="block truncate">@{c.username}</b><span className="text-[11px] text-[var(--mute)]">{c.location}</span></span></Link>, sort: (c) => c.username },
    { key: 'fit', label: 'Brand fit', render: (c) => <b>{fmtPct(c.brand_fit_pct)}</b>, sort: (c) => c.brand_fit_pct, align: 'right' },
    { key: 'followers', label: 'Followers', render: (c) => (c.followers == null ? '' : fmtNum(c.followers)), sort: (c) => c.followers ?? 0, align: 'right' },
    { key: 'er', label: 'Engagement', render: (c) => (c.er_pct == null ? '' : `${fmtPct(c.er_pct)}`), sort: (c) => c.er_pct ?? 0, align: 'right' },
    { key: 'views', label: 'Avg views', render: (c) => (c.avg_views == null ? '' : fmtNum(c.avg_views)), sort: (c) => c.avg_views ?? 0, align: 'right' },
    { key: 'sent', label: 'Sentiment', render: (c) => (c.sentiment == null ? '' : c.sentiment), sort: (c) => c.sentiment ?? 0, align: 'right' },
    { key: 'collabs', label: 'Worked with', render: (c) => <Collabs list={c.past_collabs || []} /> },
    { key: 'price', label: 'From', render: (c) => (c.price ? <b className="whitespace-nowrap">{dirham(c.price.label)}</b> : <span className="text-[var(--mute)]">On request</span>), sort: (c) => c.price?.from_cents ?? 0, align: 'right' },
    { key: 'sel', label: '', render: (c) => (c.profile_id ? <SelectToggle profileId={c.profile_id} source="match" compact /> : null) },
  ]
  return (
    <>
      <section className="stage grid gap-4 p-3 sm:p-6">
        <div className="h-[460px] w-full overflow-hidden rounded-[28px] sm:h-[560px]">{cards.length > 0 && <BoosterPack cards={cards} />}</div>
        <p className="text-center text-[13px] text-[var(--mute)]">Open the pack: your five best matches, the best last.</p>
      </section>
      <div className="flex flex-wrap items-center gap-3">
        <span className="mr-auto grid gap-0.5"><h2 className="disp text-[26px] font-extrabold">{items.length} creators fit</h2>
          <span className="text-[12px] text-[var(--mute)]">Audience match is added once Instagram approves our app.</span></span>
        <Segmented options={['Cards', 'Table']} value={view} onChange={setView} />
        <button type="button" disabled={cmp.length < 2} onClick={() => setCmpOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[13px] font-semibold disabled:opacity-40"><Columns3 className="size-4" />Compare{cmp.length ? ` ${cmp.length}` : ''}</button>
        <ExportMenu filename={`creator-match-${id}`} csvPath={matchApi.csvPath(id)} pdfPath={reportPath('match', undefined, { search_id: id })} />
        {!readOnly && bookable.length > 0 && <ActionButton label={`Get pricing for the top ${Math.min(5, bookable.length)}`} busyLabel="Adding" doneLabel="Opening" tone="lime" resetAfter={2}
          onAction={async () => { qc.setQueryData(TRAY_KEY, await selectionApi.add(bookable.slice(0, 5).map((c) => c.profile_id!), 'match')); openPricing() }} />}
      </div>
      {view === 'Table' ? <div className="card p-4 sm:p-5"><SortTable rows={items} cols={cols} rowKey={(c) => c.username} initial={{ key: 'fit', dir: -1 }} /></div> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((c, i) => <MatchCard key={c.username} c={c} rank={i} cmp={cmp.includes(c.profile_id || c.username)} onCmp={() => toggleCmp(c.profile_id || c.username)} />)}
        </div>
      )}
      {cmp.length > 0 && (
        <div className="sticky bottom-24 z-30 mx-auto flex items-center gap-3 rounded-full border border-[var(--line)] bg-[var(--bg)] py-2 pl-3 pr-2 shadow-lg">
          <span className="flex -space-x-2">{cmp.map((k) => { const c = items.find((x) => (x.profile_id || x.username) === k); return <Avatar key={k} src={c?.avatar} name={c?.username || k} size={28} className="ring-2 ring-[var(--bg)]" /> })}</span>
          <span className="text-[13px] font-semibold">{cmp.length} to compare</span>
          <button type="button" disabled={cmp.length < 2} onClick={() => setCmpOpen(true)} className="h-9 rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)] disabled:opacity-40">Compare</button>
          <button type="button" aria-label="Clear compare" onClick={() => setCmp([])} className="grid size-9 place-items-center rounded-full hover:bg-[var(--stage)]"><X className="size-4" /></button>
        </div>
      )}
      <CompareSheet ids={cmp} open={cmpOpen} onClose={() => setCmpOpen(false)} />
    </>
  )
}

/** After creators join the selection, the pricing sheet opens: the same request, confirmation and tracking everywhere. */
function openPricing() { setTimeout(() => window.dispatchEvent(new Event('ss:open-pricing')), 200) }

function GetPricingOne({ profileId }: { profileId: string }) {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  if (readOnly) return null
  return (
    <button type="button" onClick={async () => { try { qc.setQueryData(TRAY_KEY, await selectionApi.add([profileId], 'match')); openPricing() } catch { ssToast('Could not add. Try again.') } }}
      className="inline-flex h-9 items-center rounded-full bg-[var(--ink)] px-4 text-[12px] font-bold text-[var(--bg)]">Get pricing</button>
  )
}

function ComparePricing({ ids, onDone }: { ids: string[]; onDone: () => void }) {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  if (readOnly) return null
  return <ActionButton label={`Get pricing for these ${ids.length}`} busyLabel="Adding" doneLabel="Opening" tone="lime" resetAfter={1}
    onAction={async () => { qc.setQueryData(TRAY_KEY, await selectionApi.add(ids, 'match')); onDone(); openPricing() }} />
}

function MatchCard({ c, rank, cmp, onCmp }: { c: MatchItem; rank: number; cmp: boolean; onCmp: () => void }) {
  return (
    <article className={cn('card grid content-start gap-4 p-5 transition-shadow animate-in fade-in slide-in-from-bottom-2 fill-mode-both', rank === 0 && 'ring-2 ring-[var(--lime)]')} style={{ animationDelay: `${Math.min(rank, 9) * 50}ms` }}>
      <div className="flex items-start gap-3">
        <Link href={creatorHref(c.username)} className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar src={c.avatar} name={c.username} size={52} />
          <span className="min-w-0"><b className="block truncate text-[16px]">@{c.username}</b><span className="text-[12px] text-[var(--mute)]">{[c.full_name, c.location].filter(Boolean).join(', ')}</span></span>
        </Link>
        <span className="grid justify-items-end"><b className="disp text-[24px] leading-none">{fmtPct(c.brand_fit_pct)}</b><span className="text-[11px] font-semibold text-[var(--mute)]">{rank === 0 ? 'Best fit' : 'brand fit'}</span></span>
      </div>
      <dl className="grid grid-flow-col auto-cols-fr gap-2 text-center">
        {([[c.followers != null ? fmtNum(c.followers) : '', 'followers'], [c.er_pct != null ? fmtPct(c.er_pct) : '', 'engagement'], [c.avg_views != null ? fmtNum(c.avg_views) : '', 'avg views']] as const).filter(([v]) => v).map(([v, l]) => (
          <div key={l} className="rounded-2xl bg-[var(--stage)] px-2 py-2.5"><dd className="text-[16px] font-bold tabular-nums">{v}</dd><dt className="text-[11px] text-[var(--mute)]">{l}</dt></div>
        ))}
      </dl>
      <span className="text-[11px] font-bold uppercase tracking-[.08em] text-[var(--mute)]">Why they fit</span>
      <ul className="-mt-2 grid gap-1.5">{c.reasons.map((r) => <li key={r} className="flex items-start gap-2 text-[13px]"><Check className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} />{r}</li>)}</ul>
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--mute)]">
        {(c.past_collabs || []).length > 0 && <span className="flex items-center gap-1.5">Worked with<Collabs list={c.past_collabs!} /></span>}
        {c.posted_about_you && <span className="chip l !h-6">Posted about you</span>}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-4">
        <span className="mr-auto text-[13px]">{c.price ? <><b>From {dirham(c.price.label)}</b> a Reel</> : <span className="text-[var(--mute)]">Price on request</span>}</span>
        <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-2 text-[12px] font-semibold text-[var(--mute)]"><input type="checkbox" checked={cmp} onChange={onCmp} className="size-4 accent-[var(--ink)]" />Compare</label>
        {c.profile_id && <SelectToggle profileId={c.profile_id} source="match" compact />}
        {c.profile_id && <GetPricingOne profileId={c.profile_id} />}
      </div>
    </article>
  )
}

function CompareSheet({ ids, open, onClose }: { ids: string[]; open: boolean; onClose: () => void }) {
  const q = useQuery({ queryKey: ['ss', 'v2', 'match', 'compare', ids.join(',')], queryFn: () => matchApi.compare(ids), enabled: open && ids.length >= 2 })
  const router = useRouter()
  return (
    <Sheet open={open} onOpenChange={(o: boolean) => { if (!o) onClose() }}>
      <SheetContent side="bottom" className="max-h-[88vh] gap-0 p-0 [&>button]:hidden">
        <div className={cn('ss max-h-[88vh] overflow-y-auto bg-[var(--bg)]', ssFont.variable)}>
          <div className="mx-auto grid max-w-[1100px] gap-5 p-5 sm:p-8">
            <header className="flex items-start justify-between gap-3">
              <div><SheetTitle className="disp text-[26px] font-extrabold">Side by side</SheetTitle><SheetDescription className="text-[13px] text-[var(--mute)]">Best in each row in lime. Prices include creator fees and our management.</SheetDescription></div>
              <button type="button" aria-label="Close" onClick={onClose} className="grid size-9 place-items-center rounded-full bg-[var(--stage)]"><X className="size-4" /></button>
            </header>
            {!q.data ? <Skeleton className="h-[360px] rounded-[24px]" /> : (
              <div className="-mx-2 overflow-x-auto">
                <table className="w-full min-w-[560px] border-separate border-spacing-0 text-[14px]">
                  <thead><tr><th />{q.data.creators.map((c) => (
                    <th key={c.username} className="px-2 pb-4 text-left align-bottom">
                      <button type="button" onClick={() => router.push(creatorHref(c.username))} className="grid justify-items-start gap-2 text-left">
                        <Avatar src={c.avatar} name={c.username} size={48} /><b className="text-[14px]">@{c.username}</b></button>
                      <div className="mt-2">{c.profile_id && <SelectToggle profileId={c.profile_id} source="match" compact />}</div>
                    </th>))}</tr></thead>
                  <tbody>{q.data.rows.map((r) => (
                    <tr key={r.metric}>
                      <td className="border-t border-[var(--line)] py-3 pr-3 text-[13px] font-semibold text-[var(--mute)]">{r.label}</td>
                      {q.data!.creators.map((c) => { const v = r.values[c.username]
                        return <td key={c.username} className="border-t border-[var(--line)] px-2 py-2 tabular-nums"><span className={cn('inline-block rounded-full px-2.5 py-1', r.best === c.username && 'bg-[var(--lime)] font-bold text-[#111]')}>
                          {v == null || (Array.isArray(v) && !v.length) ? <span className="text-[var(--mute)]">{r.metric === 'price' ? 'On request' : 'Not known'}</span>
                            : Array.isArray(v) ? <Collabs list={v as unknown[]} />
                            : r.metric === 'price' ? dirham(String(v)) : r.metric === 'er_pct' ? fmtPct(Number(v)) : typeof v === 'number' ? fmtNum(v) : String(v)}</span></td> })}
                    </tr>))}</tbody>
                </table>
              </div>
            )}
            {q.data && q.data.creators.some((c) => c.profile_id) && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
                <span className="text-[14px] text-[var(--mute)]">Ready to choose? We confirm availability and prices within one working day. Free to ask; nothing is booked.</span>
                <ComparePricing ids={q.data.creators.map((c) => c.profile_id).filter((x): x is string => !!x)} onDone={onClose} />
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

/** Brands a creator worked with: a logo where we hold one, else a small @handle chip. Three, then +N. No initials. */
function Collabs({ list }: { list: unknown[] }) {
  const items = list.map((b) => (typeof b === 'string' ? { username: b, logo: null } : (b as { username: string; logo: string | null }))).filter((b) => b.username)
  const shown = items.slice(0, 3)
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {shown.map((b) => b.logo
        ? <Avatar key={b.username} src={b.logo} name={b.username} size={22} className="ring-2 ring-[var(--bg)]" />
        : <span key={b.username} className="max-w-[110px] truncate rounded-full bg-[var(--stage)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink)]">@{b.username}</span>)}
      {items.length > 3 && <span className="text-[11px] font-semibold text-[var(--mute)]">+{items.length - 3}</span>}
    </span>
  )
}
