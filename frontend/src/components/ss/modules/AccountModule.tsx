'use client'

import { fmtPct } from '@/components/ss/depth/charts'
/** /intelligence: Account Intelligence. Connect, read, report. */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ssApi, compactNum, type AccountReport, type AccountStatus } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { ActionButton, AuroraBorder, RidgeCard, StatusPill } from '../mf'
import { TONE } from '../catalogue'
import { Avatar, ErrorState, Icon, ModuleGate, SectionTitle, TypeBadge, UpsellCard, handleSsError, useSsInvalidate, Write } from '../ui'
import { Skeleton } from '@/components/ui/skeleton'
import { AccountDepth } from './account/AccountDepth'
import { SinceStrip } from './account/SinceStrip'
import { ConnectedBar, ConnectScreen, ReadingScreen, reviewStatus } from './account/AccountStates'
import { useReviewState } from '../review/registry'
import { AuditSection } from './account/audit/AuditSection'

export function AccountModule() {
  return (
    <>
      <Welcome />
      <ModuleGate moduleKey="account">{() => <AccountBody />}</ModuleGate>
    </>
  )
}

const PLAN_LABEL: Record<string, string> = { starter: 'Starter', growth: 'Growth', pro: 'Pro' }

/** Straight from the website's Start free: one line on what happens next, and the plan they chose. */
function Welcome() {
  const [w, setW] = React.useState<{ welcome: boolean; plan: string | null; interval: 'monthly' | 'annual' }>({ welcome: false, plan: null, interval: 'monthly' })
  React.useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const plan = p.get('plan')
    if (plan && PLAN_LABEL[plan]) localStorage.setItem('ss-intended-plan', JSON.stringify({ plan, interval: p.get('interval') === 'annual' ? 'annual' : 'monthly' }))
    let kept: { plan?: string; interval?: string } = {}
    try { kept = JSON.parse(localStorage.getItem('ss-intended-plan') || '{}') } catch { /* nothing kept */ }
    setW({ welcome: p.get('welcome') === '1', plan: kept.plan && PLAN_LABEL[kept.plan] ? kept.plan : null, interval: kept.interval === 'annual' ? 'annual' : 'monthly' })
  }, [])
  if (!w.welcome && !w.plan) return null
  return (
    <div className="mb-6 grid gap-3 md:grid-cols-[1.4fr_1fr]">
      {w.welcome && (
        <div className="flex items-center gap-4 rounded-[22px] bg-[var(--lime)] p-5">
          <span className="grid size-11 flex-none place-items-center rounded-xl bg-[var(--bg)]"><Icon name="spark" /></span>
          <div>
            <div className="text-[16px] font-semibold">Welcome. Connect your Instagram for your first report.</div>
            <div className="text-[14px] text-[var(--ink2)]">It takes about 30 seconds to start and a few minutes to read your posts.</div>
          </div>
        </div>
      )}
      {w.plan && (
        <div className="card flex flex-wrap items-center gap-4 p-5">
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-[var(--mute)]">The plan you picked</div>
            <div className="disp text-[22px] font-bold">{PLAN_LABEL[w.plan]}, {w.interval}</div>
          </div>
          <Write><ActionButton label={`Start ${PLAN_LABEL[w.plan]}`} busyLabel="Opening checkout" doneLabel="Opening" resetAfter={3}
            onAction={async () => {
              try {
                const r = await ssApi.billing.checkoutPlan(w.plan!, w.interval)
                localStorage.removeItem('ss-intended-plan')
                if (r.url && r.url !== '#') window.location.href = r.url
              } catch (e) { handleSsError(e) }
            }} /></Write>
        </div>
      )}
    </div>
  )
}

function AccountBody() {
  const review = useReviewState('account')
  const status = useQuery({
    queryKey: ['ss', 'account', 'status'], queryFn: ssApi.account.status, enabled: !review,
    refetchInterval: (q) => ((q.state.data as AccountStatus | undefined)?.state === 'reading' ? 2000 : false),
  })
  const reviewed = review ? reviewStatus(review) : null
  const ready = (reviewed ?? status.data)?.state === 'ready'
  const report = useQuery({ queryKey: ['ss', 'account', 'report'], queryFn: ssApi.account.report, enabled: ready && !reviewed })

  if (!reviewed && status.isLoading) return <Skeleton className="h-80 rounded-[32px]" />
  if (!reviewed && status.isError) return <ErrorState error={status.error} onRetry={() => status.refetch()} />
  const s = reviewed ?? status.data!
  const changed = () => { if (!reviewed) status.refetch() }

  if (ready) return <><ConnectedBar status={s} onChanged={changed} review={!!reviewed} /><div className="mb-14 mt-2"><SinceStrip /></div><div className="mb-16"><AuditSection review={review?.startsWith('audit_') ? review : review ? 'connected' : null} /></div><AccountDepth /></>
  if (s.state === 'reading') return <ReadingScreen status={s} />
  if (s.state === 'none' || s.state === 'failed') return <ConnectScreen key={review || s.state} status={s} onChanged={changed} review={review} />
  return (
    <div className="grid gap-8">
      <section className="stage grid items-center gap-6 p-4 sm:p-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-10">
        <ConnectCard status={s} onChanged={() => status.refetch()} />
        {ready ? (
          report.isLoading ? <div className="grid gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[140px] rounded-[26px]" />)}</div>
            : report.isError ? <ErrorState title="The report did not load" error={report.error} onRetry={() => report.refetch()} />
              : <Headlines report={report.data!} />
        ) : (
          <div className="grid gap-3 opacity-60" aria-hidden="true">
            {['What lifts your reach', 'Your best hour and day', 'Your strongest format'].map((t, i) => (
              <div key={t} className={cn('flex h-[120px] flex-col justify-end rounded-[26px] border border-dashed border-[var(--line2)] p-6', i === 0 && 'bg-[var(--lime2)]')}>
                <b className="disp text-[26px] font-extrabold">{s.state === 'reading' ? 'Reading' : 'Waiting'}</b>
                <span className="text-[14px] font-semibold text-[var(--ink2)]">{t}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {ready && report.data && <ReportBody report={report.data} />}
    </div>
  )
}

/* ── connect ───────────────────────────────────────────────────────────── */

/** Instagram's own rule: 1 to 30 of a-z, 0-9, dot and underscore; no dot at either end, no two dots together. */
export function handleError(h: string): string | null {
  if (!h) return 'Type your Instagram handle first'
  if (h.length > 30) return 'Instagram handles are at most 30 characters'
  if (!/^[a-z0-9._]+$/.test(h)) return 'Only letters, numbers, dots and underscores'
  if (/^.|.$|../.test(h)) return 'A handle cannot start or end with a dot, or have two dots together'
  return null
}

export function ConnectCard({ status, onChanged }: { status: AccountStatus; onChanged: () => void }) {
  const [handle, setHandle] = React.useState(status.username || '')
  const [err, setErr] = React.useState<string | null>(null)
  const invalidate = useSsInvalidate()
  const connected = status.state !== 'none'
  const pillState = status.state === 'reading' ? 'busy' : status.state === 'ready' ? 'done' : status.state === 'failed' ? 'fail' : 'idle'
  const total = status.posts_total ?? 12
  const left = Math.max(0, total - (status.posts_read ?? 0))

  return (
    <AuroraBorder className="w-full">
      <div className="grid justify-items-start gap-4 rounded-[28px] bg-[var(--bg)] p-7 sm:p-8">
        <span className="grid size-14 place-items-center rounded-2xl border border-[var(--line)]" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30"><defs><radialGradient id="igg" cx="30%" cy="107%" r="150%"><stop offset="0" stopColor="#fdf497" /><stop offset=".05" stopColor="#fdf497" /><stop offset=".45" stopColor="#fd5949" /><stop offset=".6" stopColor="#d6249f" /><stop offset=".9" stopColor="#285AEB" /></radialGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="none" stroke="url(#igg)" strokeWidth="2" /><circle cx="12" cy="12" r="4.4" fill="none" stroke="url(#igg)" strokeWidth="2" /><circle cx="17.5" cy="6.5" r="1.3" fill="#d6249f" /></svg>
        </span>
        {connected && status.username ? (
          <div className="flex items-center gap-3">
            <Avatar src={status.avatar} name={status.username} size={44} />
            <div>
              <h3 className="text-[24px] font-bold leading-tight">@{status.username}</h3>
              {status.followers != null && <div className="text-[13px] font-semibold text-[var(--mute)]">{compactNum(status.followers)} followers</div>}
            </div>
          </div>
        ) : (
          <h3 className="text-[30px] font-bold leading-none">Connect your Instagram</h3>
        )}
        {!connected || status.state === 'failed' ? (
          <>
            <label className="grid w-full gap-1.5 text-[13px] font-semibold text-[var(--mute)]">
              Your Instagram handle
              <span className={cn('flex h-12 items-center rounded-full border px-4 text-[16px] text-[var(--ink)] focus-within:border-[var(--ink)]', err ? 'border-[#d4483b]' : 'border-[var(--line)]')}>
                <span className="text-[var(--mute)]">@</span>
                <input data-ig-handle value={handle} aria-invalid={!!err} onChange={(e) => { setHandle(e.target.value.replace(/^@/, '').trim().toLowerCase()); setErr(null) }} placeholder="yourbrand"
                  className="h-full w-full bg-transparent pl-1 outline-none" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
              </span>
              {err && <span role="alert" className="text-[13px] font-semibold text-[#d4483b]">{err}</span>}
            </label>
            <p className="-mt-1 text-[13px] text-[var(--mute)]">Your account needs to be public. Business and Creator accounts work best.</p>
            <Write><ActionButton label="Connect Instagram" busyLabel="Connecting" doneLabel="Connected" icon="check" resetAfter={0}
              onAction={async () => {
                const bad = handleError(handle)
                if (bad) { setErr(bad); throw new Error('handle') }
                try { await ssApi.account.connect(handle) } catch (e) { handleSsError(e) }
                onChanged(); invalidate()
              }} /></Write>
          </>
        ) : null}
        {connected && <StatusPill state={pillState} total={total} left={left} onRetry={() => onChanged()} />}
        <p className="text-[13px] text-[var(--mute)]">Read-only, from your public profile. We never post.</p>
      </div>
    </AuroraBorder>
  )
}

/* ── report ────────────────────────────────────────────────────────────── */

function Headlines({ report }: { report: AccountReport }) {
  return (
    <div className="grid w-full gap-3">
      {report.headline_insights.slice(0, 3).map((h, i) => (
        <RidgeCard key={h.label} lime={i === 0} className="h-[140px]">
          <div className="rc">{h.value != null ? <><b>{h.value}</b><span>{h.label}</span></> : <><b className="!text-[20px] !leading-tight">{h.label}</b><span>Few posts</span></>}</div>
        </RidgeCard>
      ))}
    </div>
  )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function ReportBody({ report }: { report: AccountReport }) {
  const lift = report.collab_lift_pct
  return (
    <>
      {report.changes_since_last.length > 0 && (
        <section className="flex flex-wrap gap-2" aria-label="Since your last report">
          {report.changes_since_last.map((c) => <span key={c} className="chip"><Icon name="refresh" className="!size-4" />{c}</span>)}
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-6">
          <SectionTitle title="When your posts do best" sub={report.best_day && report.best_time ? `${report.best_day}, ${report.best_time}. Darker means more reach.` : 'Darker means more reach.'} />
          <Heatmap grid={report.heatmap} />
        </div>
        <div className="card p-6">
          <SectionTitle title="Your format mix" sub="Share of your posts, and the reach each gets" />
          <FormatMix report={report} />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="card p-6">
          <SectionTitle title="What lifts your reach" />
          <ol className="grid gap-2">
            {report.what_lifts.map((l, i) => (
              <li key={l.label} className={cn('flex items-center justify-between gap-3 rounded-2xl px-4 py-3', i === 0 ? 'bg-[var(--lime)]' : 'bg-[var(--stage)]')}>
                <span className="text-[15px] font-semibold">{l.label}</span>
                <span className="disp text-[20px] font-extrabold">+{fmtPct(l.lift_pct)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="card p-6">
          <SectionTitle title="Your top posts" sub="Last 90 days, by reach" />
          {report.top_posts.length === 0 ? <p className="text-[14px] text-[var(--mute)]">No posts in the last 90 days.</p> : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {report.top_posts.slice(0, 6).map((p) => (
                <a key={p.shortcode} href={`https://www.instagram.com/p/${p.shortcode}/`} target="_blank" rel="noreferrer" className="group relative overflow-hidden rounded-[18px] bg-[var(--stage)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.thumb ? <img src={p.thumb} alt="" className="aspect-[4/5] w-full object-cover transition-transform group-hover:scale-[1.03]" /> : <div className="aspect-[4/5]" />}
                  <span className="absolute left-2 top-2"><TypeBadge type={p.type} /></span>
                  {p.reach != null && <span className="absolute bottom-2 left-2 rounded-full bg-[var(--bg)] px-2.5 py-1 text-[12px] font-bold">{compactNum(p.reach)} reach</span>}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <UpsellCard moment="account_collabs" eyebrow="From your report" icon="users"
          title={lift ? `Collabs lift you ${lift}%. Want us to find creators?` : 'Want us to find creators who fit?'}
          line="Creator Match ranks the creators who fit your audience, with the reasons." cta="Find creators" doneLabel="Opening" href="/match"
          payload={{ collab_lift_pct: lift ?? null }} />
        {report.history && report.history.length > 0 && (
          <div className="card p-6">
            <SectionTitle title="Earlier reports" />
            <ul className="grid gap-2">
              {report.history.map((h) => (
                <li key={h.generated_at} className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-2 text-[14px] last:border-0">
                  <span className="font-semibold">{h.headline}</span>
                  <span className="whitespace-nowrap text-[var(--mute)]">{new Date(h.generated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  )
}

function Heatmap({ grid }: { grid?: number[][] | null }) {
  if (!grid || grid.length !== 7) return <p className="text-[14px] text-[var(--mute)]">Not enough posts yet to show your best hours.</p>
  const hours = [0, 3, 6, 9, 12, 15, 18, 21]
  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[520px] gap-[3px]" style={{ gridTemplateColumns: '36px repeat(24, minmax(0,1fr))' }}>
        <span />
        {Array.from({ length: 24 }, (_, h) => <span key={h} className="text-center text-[10px] font-semibold text-[var(--mute)]">{hours.includes(h) ? h : ''}</span>)}
        {grid.map((row, d) => (
          <React.Fragment key={d}>
            <span className="self-center text-[12px] font-semibold text-[var(--mute)]">{DAYS[d]}</span>
            {row.map((v, h) => (
              <span key={h} title={`${DAYS[d]} ${h}:00`} className="aspect-square rounded-[4px]"
                style={{ background: v > 0.85 ? 'var(--lime)' : `color-mix(in oklab, var(--ink) ${Math.round((0.05 + v * 0.75) * 100)}%, transparent)` }} />
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

function FormatMix({ report }: { report: AccountReport }) {
  const mix = report.format_mix.filter((f) => f.share_pct > 0)
  if (!mix.length) return <p className="text-[14px] text-[var(--mute)]">No posts to measure yet.</p>
  return (
    <div className="grid gap-4">
      <div className="flex h-4 overflow-hidden rounded-full">
        {mix.map((f) => <span key={f.type} style={{ width: `${f.share_pct}%`, background: TONE[f.type][0] }} />)}
      </div>
      <ul className="grid gap-2">
        {mix.map((f) => (
          <li key={f.type} className="flex items-center justify-between gap-3">
            <TypeBadge type={f.type} />
            <span className="text-[14px] text-[var(--mute)]">{fmtPct(f.share_pct)} of posts{f.avg_reach != null && <> · <b className="text-[var(--ink)]">{compactNum(f.avg_reach)}</b> avg reach</>}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

