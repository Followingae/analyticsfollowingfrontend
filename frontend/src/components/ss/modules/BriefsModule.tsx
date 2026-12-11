'use client'

/** /briefs: drafted briefs with statuses, the editor, the stamp and the send. */
import * as React from 'react'
import { BriefsDepth } from './briefs/BriefsDepth'
import { useRouter, useSearchParams } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ssApi, SsCreditsError, type Brief, type BriefStatus } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { ActionButton, HoldToConfirm, StampPage, ssToast } from '../mf'
import { briefPageImage } from '../canvasCards'
import { Avatar, CreditsShort, EmptyState, ErrorState, Icon, ModuleGate, SectionTitle, UpsellCard, handleSsError, useSsInvalidate, Write, useReadOnly } from '../ui'

const STATUS: Record<BriefStatus, { label: string; cls: string; step: number }> = {
  draft: { label: 'Draft', cls: 'bg-[var(--stage)]', step: 3 },
  sent: { label: 'Sent', cls: 'bg-[var(--lime2)]', step: 5 },
  quote_ready: { label: 'Quote ready', cls: 'bg-[var(--lime)]', step: 5 },
  booked: { label: 'Booked', cls: 'bg-[var(--ink)] text-[var(--on-ink)]', step: 6 },
}

const FLOW = [
  ['Pick creators', 'Creator Match'], ['Get pricing', 'The envelope'], ['Brief drafted', 'From your report and plan'],
  ['You approve', 'The stamp'], ['Our quote in 24h', 'From our team'], ['Campaign', 'Self-serve or Managed'],
]

export function BriefsModule() {
  return <ModuleGate moduleKey="briefs" alwaysOpen>{() => <BriefsBody />}</ModuleGate>
}

function Flow({ step }: { step: number }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {FLOW.map(([b, s], i) => (
        <div key={b} className={cn('grid gap-1.5 rounded-[18px] p-3.5', i + 1 === step || (step === 3 && i === 3) ? 'bg-[var(--lime)]' : 'bg-[var(--bg)]')}>
          <em className="text-[11px] font-bold not-italic text-[var(--mute)]">Step {i + 1}</em>
          <b className="disp text-[15px] font-bold leading-[1.2]">{b}</b>
          <small className="text-[12px] text-[var(--mute)]">{s}</small>
        </div>
      ))}
    </div>
  )
}

function BriefsBody() {
  const params = useSearchParams()
  const id = params?.get('id') || null
  return id ? <Editor id={id} /> : <BriefsDepth />
}

/** v1 list, kept until v2 is live everywhere. */
export function BriefsListV1() {
  const router = useRouter()
  const invalidate = useSsInvalidate()
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const q = useQuery({ queryKey: ['ss', 'briefs'], queryFn: ssApi.briefs.list })

  const draftBtn = (
    <Write><ActionButton label="Draft a brief, 20 credits" busyLabel="Writing your brief" doneLabel="Brief ready" icon="check" resetAfter={0}
      onAction={async () => {
        let id = ''
        try { id = (await ssApi.briefs.draft({})).id } catch (e) { handleSsError(e, setShort) }
        invalidate()
        router.push(`/briefs?id=${encodeURIComponent(id)}`)
      }} /></Write>
  )

  return (
    <div className="grid gap-8">
      <section className="stage grid gap-5 p-3 sm:p-6"><Flow step={3} /></section>
      {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
      {q.isLoading ? <Skeleton className="h-60 rounded-[28px]" />
        : q.isError ? <ErrorState error={q.error} onRetry={() => q.refetch()} />
          : !q.data!.items.length ? (
            <EmptyState icon="doc" title="No briefs yet" line="We write it from your report, your planned posts and the creators you picked. You approve it, then our team quotes within 24 hours.">
              {draftBtn}
            </EmptyState>
          ) : (
            <section>
              <SectionTitle title="Your briefs" sub="Approve a draft and send it to our team for a quote" right={draftBtn} />
              <ul className="grid gap-2">
                {q.data!.items.map((b) => (
                  <li key={b.id}>
                    <button type="button" onClick={() => router.push(`/briefs?id=${encodeURIComponent(b.id)}`)}
                      className="card flex w-full flex-wrap items-center gap-4 p-4 text-left transition-shadow hover:shadow-[0_0_0_1.5px_var(--ink)]">
                      <span className="grid size-11 place-items-center rounded-xl bg-[var(--stage)]"><Icon name="doc" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[16px] font-semibold">{b.title}</span>
                        <span className="block text-[13px] text-[var(--mute)]">
                          {[b.creators != null && `${b.creators} creators`, b.posts != null && `${b.posts} posts`, b.updated_at && new Date(b.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })].filter(Boolean).join(' · ')}
                        </span>
                      </span>
                      <span className={cn('rounded-full px-3 py-1 text-[12px] font-bold', STATUS[b.status].cls)}>{STATUS[b.status].label}</span>
                      <Icon name="right" className="text-[var(--mute)]" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
      <section className="grid gap-4 md:grid-cols-2">
        <SidebarBriefCard />
      </section>
    </div>
  )
}

/** "Submit a brief to our team": the same brief form as the website. */
export function SidebarBriefCard({ compact }: { compact?: boolean }) {
  return (
    <UpsellCard moment="sidebar_brief" eyebrow="Always here" icon="doc" title="Submit a brief to our team"
      line="The same brief form as our website. We reply with a proposal." cta="Open the brief" doneLabel="Opening" href="/briefs?new=1"
      className={compact ? 'p-4' : undefined} />
  )
}

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)

function Editor({ id }: { id: string }) {
  const router = useRouter()
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['ss', 'brief', id], queryFn: () => ssApi.briefs.get(id) })
  const [form, setForm] = React.useState<Brief | null>(null)
  const [approved, setApproved] = React.useState(false)
  React.useEffect(() => { if (q.data) setForm(q.data) }, [q.data])
  // The stamped page is the SAVED brief, so typing does not redraw the shader.
  const image = React.useMemo(() => (q.data && typeof document !== 'undefined' ? briefPageImage(q.data) : ''), [q.data])

  const ro = useReadOnly()
  if (q.isLoading || (!form && !q.isError)) return <Skeleton className="h-[640px] rounded-[32px]" />
  if (q.isError || !form) return <ErrorState title="This brief did not load" error={q.error} onRetry={() => q.refetch()} />

  const editable = !ro && (form.status === 'draft')
  const st = STATUS[form.status]
  const set = (k: keyof Brief, v: unknown) => setForm((f) => (f ? { ...f, [k]: v } : f))

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={() => router.push(`/briefs/${encodeURIComponent(id)}`)}><Icon name="left" className="!size-4" />Back to the brief</button>
        <span className={cn('rounded-full px-3 py-1 text-[12px] font-bold', st.cls)}>{st.label}</span>
      </div>
      <section className="stage grid gap-5 p-3 sm:p-6"><Flow step={approved ? 4 : st.step} /></section>

      <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="card grid gap-4 p-5 sm:p-7">
          <SectionTitle title={editable ? 'Your brief, drafted' : 'Your brief'} sub={editable ? 'Change anything. It is the same brief our team uses.' : 'Sent to our team. Our quote comes back here.'} />
          <TextField label="Title" value={form.title} onChange={(v) => set('title', v)} disabled={!editable} />
          <TextField label="Objective" value={form.objective || ''} onChange={(v) => set('objective', v)} disabled={!editable} area />
          <TextField label="Audience" value={form.audience || ''} onChange={(v) => set('audience', v)} disabled={!editable} area />
          <TextField label="Key messages, one a line" value={(form.key_messages || []).join('\n')} onChange={(v) => set('key_messages', lines(v))} disabled={!editable} area />
          <TextField label="Deliverables, like 3 Reel" value={(form.deliverables || []).map((d) => `${d.count} ${d.type}`).join('\n')} disabled={!editable} area
            onChange={(v) => set('deliverables', lines(v).map((l) => { const m = l.match(/^(\d+)\s*x?\s*(.+)$/i); return m ? { count: Number(m[1]), type: m[2] } : { count: 1, type: l } }))} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Timeline" value={form.timeline || ''} onChange={(v) => set('timeline', v)} disabled={!editable} />
            <TextField label="Budget" value={form.budget_band || ''} onChange={(v) => set('budget_band', v)} disabled={!editable} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Do" value={(form.dos || []).join('\n')} onChange={(v) => set('dos', lines(v))} disabled={!editable} area />
            <TextField label="Don't" value={(form.donts || []).join('\n')} onChange={(v) => set('donts', lines(v))} disabled={!editable} area />
          </div>
          {form.creators_list && form.creators_list.length > 0 && (
            <div className="grid gap-2">
              <span className="text-[13px] font-semibold text-[var(--mute)]">Creators</span>
              <div className="flex flex-wrap gap-2">{form.creators_list.map((c) => (
                <span key={c.id} className="chip bg-[var(--bg)] shadow-[0_0_0_1px_var(--line)]"><Avatar src={c.avatar} name={c.username} size={22} />@{c.username}</span>
              ))}</div>
            </div>
          )}
          {editable && (
            <ActionButton label="Save changes" busyLabel="Saving" doneLabel="Saved" icon="save" resetAfter={2}
              onAction={async () => {
                try { const b = await ssApi.briefs.update(id, form); qc.setQueryData(['ss', 'brief', id], b) } catch (e) { handleSsError(e) }
              }} />
          )}
        </div>

        <div className="grid gap-4">
          <div className="h-[600px] w-full overflow-hidden rounded-[28px] bg-[var(--bg)] sm:h-[680px]">
            {image && <StampPage src={image} onDecision={(d: 'approve' | 'reject') => { setApproved(d === 'approve'); ssToast(d === 'approve' ? 'Approved. Hold the button to send it.' : 'Not approved. Edit it and stamp again.') }} />}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {editable ? (
              <HoldToConfirm label="Send brief to Following" hint={approved ? 'Hold to send' : 'Stamp it first, then hold to send'} doneLabel="Sent to our team"
                onConfirm={async () => {
                  try {
                    await ssApi.briefs.update(id, form)
                    const b = await ssApi.briefs.send(id)
                    qc.setQueryData(['ss', 'brief', id], b)
                    qc.invalidateQueries({ queryKey: ['ss', 'briefs'] })
                    ssToast('Sent. Our quote comes back within 24 hours.')
                  } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not send') }
                }} />
            ) : <span className="chip l">Sent to our team</span>}
          </div>
        </div>
      </section>

      {!editable && (
        <section className="grid gap-4 md:grid-cols-2">
          <UpsellCard moment="pricing_request" eyebrow="After your brief" icon="mail" title="Want us to run this campaign?"
            line="We book, brief, chase and report." cta="Get a Managed quote" doneLabel="Quote requested" payload={{ brief_id: id }} />
        </section>
      )}
    </div>
  )
}

function TextField({ label, value, onChange, disabled, area }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean; area?: boolean }) {
  const cls = 'w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-[15px] outline-none focus:border-[var(--ink)] disabled:bg-[var(--stage)] disabled:text-[var(--ink2)]'
  return (
    <label className="grid gap-1.5">
      <span className="text-[13px] font-semibold text-[var(--mute)]">{label}</span>
      {area ? <textarea rows={3} className={cls} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
        : <input className={cn(cls, 'h-11 rounded-full py-0')} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} />}
    </label>
  )
}
