'use client'

import { useNewBrief } from '@/components/brand/review/MyBriefs'
/**
 * /briefs: the status board (Draft, Sent, Quote ready, Approved, Live, Done) and the AI draft,
 * seen working: waypoints from the job's steps and each section landing as it is written.
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Check, FileText, PenLine, Sparkles, Upload, Users } from 'lucide-react'
import { RidgeCard } from '../../mf'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { SsCreditsError } from '@/services/ssApi'
import { briefsApi, briefHref, STAGES, STAGE_LABEL, STAGE_LINE, type BoardItem, type Section, type Stage } from '@/services/ssBriefs'
import { depthApi, followJob, type Job } from '@/services/ssDepth'
import { useTray } from '@/services/ssSelection'
import { ActionButton, AgentWaypoints, type WaypointsApi } from '../../mf'
import { useNarrow } from '../../depth/charts'
import { CreditsShort, EmptyState, ErrorState, handleSsError, useReadOnly } from '../../ui'
import { SectionSummary } from './BriefDeep'

const day = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export function BriefsDepth() {
  const [job, setJob] = React.useState<string | null>(null)
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const [hooks] = React.useState<string[]>(() => typeof window === 'undefined' ? [] : (new URLSearchParams(window.location.search).get('hooks') || '').split('|').filter(Boolean))
  const [note] = React.useState(() => hooks.length ? `Open with hooks like: ${hooks.map((h) => `"${h}"`).join('; ')}` : '')
  const tray = useTray()
  const readOnly = useReadOnly()
  const q = useQuery({ queryKey: ['ss', 'v2', 'briefs', 'board'], queryFn: briefsApi.board })
  const form = useNewBrief()
  /* ?new=1 (Submit a brief to our team, the home card): open a blank brief form straight away. */
  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).get('new') === '1' && !hooks.length && !readOnly) { window.history.replaceState(null, '', '/briefs'); void form.start() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (job) return <Drafting jobId={job} onBack={() => setJob(null)} />
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const picked = tray.data?.items.length || 0
  const start = async () => {
    try { const r = await briefsApi.draft({ profile_ids: tray.data?.items.map((x) => x.profile_id), note: note || undefined }); setJob(r.job_id) }
    catch (e) { handleSsError(e, setShort) }
  }
  const total = q.data ? STAGES.reduce((s, k) => s + (q.data!.counts[k] || 0), 0) : 0
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {!readOnly && (
        <section className="card flex flex-wrap items-center justify-between gap-3 p-3 pl-5" aria-label="Start a brief">
          <b className="disp text-[18px] font-bold">New brief</b>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={form.busy} onClick={() => void form.start()} className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[14px] font-semibold hover:bg-[var(--stage)]"><Upload className="size-4" />Upload</button>
            <button type="button" disabled={form.busy} onClick={() => void form.start()} className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[14px] font-semibold hover:bg-[var(--stage)]"><PenLine className="size-4" />From scratch</button>
            <button type="button" onClick={() => void start()} className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--lime)] px-4 text-[14px] font-semibold text-[#111] hover:brightness-95"><Sparkles className="size-4" />From my picks{picked ? ` (${picked})` : ''}</button>
          </div>
        </section>
      )}
      {!readOnly && hooks.length > 0 && (
        <section className="card grid gap-4 p-6" aria-label="Hooks from your audit">
          <b className="disp text-[20px] font-bold">Hooks from your audit</b>
          <ul className="grid gap-2 sm:grid-cols-2">{hooks.map((h) => <li key={h} dir="auto" className="rounded-2xl bg-[var(--stage)] p-4 text-[16px] font-semibold">&ldquo;{h}&rdquo;</li>)}</ul>
          <div><button type="button" onClick={() => void start()} className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--lime)] px-4 text-[14px] font-semibold text-[#111]"><Sparkles className="size-4" />Draft a brief with these</button></div>
        </section>
      )}
      {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
      {!q.data ? <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">{STAGES.map((s) => <Skeleton key={s} className="h-[320px] rounded-[24px]" />)}</div>
        : total === 0 ? <EmptyState icon="doc" title="No briefs yet" line="Draft one above. It lands here as a draft, then moves along as our team quotes and books it." />
          : (
            <div>
              <div className="grid grid-cols-2 items-start gap-3 md:grid-cols-3 xl:grid-cols-6">
                {STAGES.map((s) => <Column key={s} stage={s} items={q.data!.board[s] || []} />)}
              </div>
            </div>
          )}
    </div>
  )
}

function Way({ icon, title, line, cta, onClick, action, extra, lime }: { icon: React.ReactNode; title: string; line: string; cta?: string; onClick?: () => void; action?: React.ReactNode; extra?: React.ReactNode; lime?: boolean }) {
  const body = (
    <div className="grid h-full content-between gap-5 p-5">
      <div className="grid gap-3">
        <span className={cn('grid size-11 place-items-center rounded-full', lime ? 'bg-[#111] text-white' : 'bg-[var(--stage)]')}>{icon}</span>
        <b className="disp text-[20px] font-bold leading-tight">{title}</b>
        <p className={cn('m-0 text-[14px]', lime ? 'text-[#111]/70' : 'text-[var(--mute)]')}>{line}</p>
        {extra}
      </div>
      {action || <button type="button" onClick={onClick} className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--ink)] text-[14px] font-semibold text-[var(--bg)] transition-transform hover:scale-[1.02]">{cta}</button>}
    </div>
  )
  return lime ? <RidgeCard lime className="h-full min-h-[250px] text-[#111]">{body}</RidgeCard> : <div className="card h-full min-h-[250px]">{body}</div>
}

function Column({ stage, items }: { stage: Stage; items: BoardItem[] }) {
  const hot = stage === 'quote_ready' && items.length > 0
  return (
    <section className={cn('grid content-start gap-2.5 rounded-[24px] p-3', hot ? 'bg-[var(--lime)]/30' : 'bg-[var(--stage)]')}>
      <header className="px-1 pb-1">
        <span className="flex items-baseline justify-between"><b className="text-[14px]">{STAGE_LABEL[stage]}</b><span className="text-[13px] font-bold tabular-nums">{items.length}</span></span>
      </header>
      {items.map((b, i) => (
        <Link key={b.id} href={briefHref(b.id)} className="card grid gap-2 p-3 transition-shadow hover:shadow-[0_0_0_1.5px_var(--ink)] animate-in fade-in slide-in-from-bottom-1 fill-mode-both" style={{ animationDelay: `${i * 50}ms` }}>
          <span className="flex items-start gap-2"><FileText className="mt-0.5 size-4 shrink-0 text-[var(--mute)]" /><b className="text-[14px] leading-snug">{b.title}</b></span>
          <span className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-[var(--mute)]">
            <span className="inline-flex items-center gap-1"><Users className="size-3.5" />{b.creators_count} creators</span>
            <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />{day(b.submitted_at || b.created_at)}</span>
          </span>
          {stage === 'quote_ready' && <span className="w-fit rounded-full bg-[var(--ink)] px-2.5 py-1 text-[11px] font-bold text-[var(--bg)]">Read the quote</span>}
        </Link>
      ))}
      {!items.length && <p className="rounded-2xl border border-dashed border-[var(--line)] p-3 text-center text-[12px] text-[var(--mute)]">None</p>}
    </section>
  )
}

/** Where a finished draft opens: the brief form in the account, or the preview's brief view. */
const openHref = (id: string) => (typeof window !== 'undefined' && window.location.pathname.startsWith('/ss-preview') ? `/ss-preview?view=brief&id=${encodeURIComponent(id)}` : briefHref(id))

type DraftPartial = Section & { kind: 'section' }

function Drafting({ jobId, onBack }: { jobId: string; onBack: () => void }) {
  const router = useRouter()
  const qc = useQueryClient()
  const api = React.useRef<WaypointsApi | null>(null)
  const [ready, setReady] = React.useState(false)
  const [job, setJob] = React.useState<Job<DraftPartial, { brief_id: string; completeness_pct: number }> | null>(null)
  const narrow = useNarrow()
  React.useEffect(() => {
    if (!ready) return
    const c = new AbortController(); const seen = new Set<string>(); const logged = new Set<string>(); let begun = false
    followJob<DraftPartial, { brief_id: string; completeness_pct: number }>(jobId, (j) => {
      setJob(j)
      const a = api.current; if (!a) return
      if (!begun) { a.begin('Drafting your brief', j.steps.map((x) => x.label)); begun = true }
      for (const st of j.steps) {
        if (st.state !== 'todo' && !seen.has(st.key)) { seen.add(st.key); a.step(st.label) }
        if (st.detail && !logged.has(st.key + st.detail)) { logged.add(st.key + st.detail); a.log(st.detail) }
      }
      if (j.status === 'done') { a.done(); qc.invalidateQueries({ queryKey: ['ss', 'v2', 'briefs'] }); setTimeout(() => router.push(openHref(j.result!.brief_id)), 1200) }
    }, c.signal).catch(() => { /* left */ })
    return () => c.abort()
  }, [ready, jobId]) // eslint-disable-line react-hooks/exhaustive-deps
  const secs = job?.partial || []
  const failed = job?.status === 'failed' || job?.status === 'cancelled'
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
      <aside className="card grid min-w-0 gap-4 overflow-hidden p-5 lg:sticky lg:top-6">
        <div className="grid gap-1">
          <span className="text-[13px] font-semibold text-[var(--mute)]">{failed ? 'Stopped, nothing charged' : job?.status === 'done' ? 'Done, opening it' : 'Working'}</span>
          <b className="disp text-[24px] font-extrabold leading-tight">{secs.length ? `${secs.length} of 8 sections written` : 'Reading your plan'}</b>
        </div>
        <AgentWaypoints onReady={(a: WaypointsApi) => { api.current = a; setReady(true) }} className="min-h-[260px]" width={narrow ? 300 : 352} />
        {failed ? <ActionButton label="Back to briefs" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={onBack} />
          : job?.status === 'done' ? <Link href={openHref(job.result!.brief_id)} className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--ink)] text-[14px] font-semibold text-[var(--bg)]">Open and check your brief</Link>
          : <button type="button" onClick={async () => { await depthApi.jobs.cancel(jobId).catch(() => null); onBack() }} className="h-11 rounded-full border border-[var(--line)] text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Cancel, no credits used</button>}
      </aside>
      <section className="card grid content-start gap-3 p-5" aria-label="Sections, written as they land">
        <b className="text-[16px]">Your brief, being written</b>
        <ol className="grid gap-2 md:grid-cols-2">
          {secs.map((s, i) => (
            <li key={s.key} className="grid gap-1.5 rounded-2xl bg-[var(--stage)] p-4 animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-500 fill-mode-both" style={{ animationDelay: `${(i % 2) * 140}ms` }}>
              <span className="flex items-center gap-2"><b className="text-[14px]">{s.label}</b>{s.complete ? <Check className="size-4 text-[#12924a]" /> : <span className="text-[11px] font-semibold text-[var(--mute)]">To add</span>}</span>
              <SectionSummary s={s} />
            </li>
          ))}
          {job?.status !== 'done' && !failed && Array.from({ length: Math.max(1, Math.min(2, 8 - secs.length)) }, (_, k) => <li key={`s${k}`}><Skeleton className="h-[96px] rounded-2xl" /></li>)}
        </ol>
      </section>
    </div>
  )
}
