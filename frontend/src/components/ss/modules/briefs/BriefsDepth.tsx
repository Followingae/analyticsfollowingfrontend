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
import { CalendarDays, Check, FileText, Users } from 'lucide-react'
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
  const [note, setNote] = React.useState('')
  const tray = useTray()
  const readOnly = useReadOnly()
  const q = useQuery({ queryKey: ['ss', 'v2', 'briefs', 'board'], queryFn: briefsApi.board })
  const form = useNewBrief()
  /* ?new=1 (Submit a brief to our team, the home card): open a blank brief form straight away. */
  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).get('new') === '1' && !readOnly) { window.history.replaceState(null, '', '/briefs'); void form.start() }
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
        <section className="stage grid gap-4 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="grid gap-2">
            <b className="disp text-[22px] font-extrabold leading-tight sm:text-[26px]">Draft a brief from what you already have</b>
            <p className="text-[14px] text-[var(--mute)]">We write it from your report, your planned posts{picked ? ` and the ${picked} creators in your selection` : ' and the creators you select'}. You check it, send it, and our quote comes back within 24 hours.</p>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything we should know, like a launch date or a product name"
              className="h-11 w-full max-w-[560px] rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[14px] outline-none focus:border-[var(--ink)]" />
          </div>
          <div className="grid justify-items-start gap-2 lg:justify-items-end">
            <ActionButton label="Draft a brief, 20 credits" busyLabel="Starting" doneLabel="Writing" tone="lime" resetAfter={2} onAction={start} />
            <button type="button" disabled={form.busy} onClick={() => void form.start()} className="text-[13px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">
              {form.busy ? 'Opening the form' : 'Or fill in the brief form yourself, free'}</button>
          </div>
        </section>
      )}
      {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
      {!q.data ? <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">{STAGES.map((s) => <Skeleton key={s} className="h-[320px] rounded-[24px]" />)}</div>
        : total === 0 ? <EmptyState icon="doc" title="No briefs yet" line="Draft one above. It lands here as a draft, then moves along as our team quotes and books it." />
          : (
            <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
              <div className="grid min-w-[1080px] grid-cols-6 items-start gap-3">
                {STAGES.map((s) => <Column key={s} stage={s} items={q.data!.board[s] || []} />)}
              </div>
            </div>
          )}
    </div>
  )
}

function Column({ stage, items }: { stage: Stage; items: BoardItem[] }) {
  const hot = stage === 'quote_ready' && items.length > 0
  return (
    <section className={cn('grid content-start gap-2.5 rounded-[24px] p-3', hot ? 'bg-[var(--lime)]/30' : 'bg-[var(--stage)]')}>
      <header className="px-1 pb-1">
        <span className="flex items-baseline justify-between"><b className="text-[14px]">{STAGE_LABEL[stage]}</b><span className="text-[13px] font-bold tabular-nums">{items.length}</span></span>
        <p className="text-[11px] leading-snug text-[var(--mute)]">{STAGE_LINE[stage]}</p>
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
      if (j.status === 'done') { a.done(); qc.invalidateQueries({ queryKey: ['ss', 'v2', 'briefs'] }); setTimeout(() => router.push(briefHref(j.result!.brief_id)), 1600) }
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
          : job?.status !== 'done' && <button type="button" onClick={async () => { await depthApi.jobs.cancel(jobId).catch(() => null); onBack() }} className="h-11 rounded-full border border-[var(--line)] text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Cancel, no credits used</button>}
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
