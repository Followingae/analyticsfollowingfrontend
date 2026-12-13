'use client'

/**
 * Creator Marketing Audit: what Meta Business Suite cannot show. Every finding ends in an
 * action into Creator Match, Content Planner or Briefs. Numbers come from the server; when a
 * benchmark is missing we say so and show only the brand's own figure.
 */
import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { compactNum, dirhams } from '@/services/ssApi'
import { moveHref, ssAudit, type Audit, type AuditCreator, type AuditHook, type AuditMove } from '@/services/ssAudit'
import { ActionButton, AgentWaypoints, AuroraBorder, RidgeCard, type WaypointsApi } from '../../../mf'
import { Avatar, ErrorState, Icon, Write } from '../../../ui'
import { SloshBar } from './SloshBar'

const REGION: Record<string, string> = { gcc: 'the GCC', any: 'any market' }
const CAT: Record<string, string> = { food: 'food', beauty: 'beauty', fashion: 'fashion', lifestyle: 'lifestyle', fitness: 'fitness', automotive: 'automotive', travel: 'travel', family: 'family' }
const MODULE_ICON: Record<string, string> = { match: 'users', planner: 'cal', briefs: 'doc' }
const SIGNAL: Record<string, string> = { collab: 'Collab', tagged: 'Tagged you', mentioned: 'Mentioned you', commented: 'Commented' }
const DIM: Record<string, { icon: string; label: string }> = {
  faces: { icon: 'users', label: 'Faces or product' }, language: { icon: 'globe', label: 'Caption language' },
  format: { icon: 'grid', label: 'Format' }, day: { icon: 'cal', label: 'Best day' }, hour: { icon: 'clock', label: 'Best hours' },
}

export function AuditSection({ review }: { review?: string | null }) {
  const q = useQuery({ queryKey: ['ss', 'account', 'audit', review ?? ''], queryFn: () => ssAudit.get(review),
    refetchInterval: (x) => ((x.state.data as Audit | undefined)?.state === 'pending' ? 4000 : false) })
  if (q.isLoading) return <Skeleton className="h-[420px] rounded-[32px]" />
  if (q.isError) return <ErrorState title="The audit did not load" error={q.error} onRetry={() => q.refetch()} />
  const a = q.data!
  if (a.state === 'none') return null
  if (a.state === 'pending') return <Reading />
  if (a.state === 'missing') return <Missing />
  return <Ready a={a} />
}

/* ── states ────────────────────────────────────────────────────────────── */

const STEPS = ['Reading your posts', 'Finding brands like you', 'Scoring your past collabs', 'Finding creators who know you', 'Writing your three moves']

function Reading() {
  const api = React.useRef<WaypointsApi | null>(null)
  const ready = (w: WaypointsApi) => {
    if (api.current) return
    api.current = w
    w.begin('Building your creator audit', STEPS)
    STEPS.slice(0, 2).forEach((s, i) => setTimeout(() => api.current?.step(s), 700 * (i + 1)))
  }
  return (
    <section className="grid gap-4" aria-busy="true">
      <Header />
      <div className="card grid gap-3 p-4 sm:p-6">
        <AgentWaypoints onReady={ready} />
        <p className="text-[13px] text-[var(--mute)]">This comes with your report. A few minutes, then it fills in here.</p>
      </div>
    </section>
  )
}

function Missing() {
  return (
    <section className="grid gap-4" aria-label="Creator audit">
      <Header />
      <div className="card flex flex-wrap items-center gap-4 p-6">
        <span className="grid size-11 place-items-center rounded-xl bg-[var(--stage)]"><Icon name="refresh" /></span>
        <div className="min-w-0 flex-1">
          <div className="text-[16px] font-semibold">Your audit comes with the next refresh</div>
          <div className="text-[14px] text-[var(--mute)]">This report was made before the audit existed. Use Refresh now above.</div>
        </div>
      </div>
    </section>
  )
}

function Header({ a }: { a?: Audit }) {
  const b = a?.basis
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--mute)]">Creator audit</div>
        <h2 className="disp text-[28px] font-extrabold leading-tight sm:text-[34px]">What Instagram will not tell you</h2>
      </div>
      {b && b.peers_n > 0 && (
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--mute)]">
          <span className="flex -space-x-2">{b.peers.slice(0, 5).map((p) => <Avatar key={p.username} src={p.logo} name={p.username} size={28} className="ring-2 ring-[var(--bg)]" />)}</span>
          Against {b.peers_n} {b.category ? CAT[b.category] ?? b.category : ''} brand{b.peers_n === 1 ? '' : 's'} in {REGION[b.region] ?? b.region}
        </div>
      )}
    </div>
  )
}

/* ── ready ─────────────────────────────────────────────────────────────── */

function Ready({ a }: { a: Audit }) {
  return (
    <section className="grid gap-5" aria-label="Creator audit">
      <Header a={a} />
      {a.moves && a.moves.length > 0 && <Moves moves={a.moves} />}
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <UgcGap a={a} />
        <Earned a={a} />
      </div>
      <Wins a={a} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Collabs a={a} />
        <Love a={a} />
      </div>
    </section>
  )
}

function Go({ m, tone }: { m: AuditMove; tone?: 'lime' | 'ink' }) {
  const router = useRouter()
  return <Write><ActionButton label={m.cta} busyLabel="Opening" doneLabel="Opening" icon="none" resetAfter={2} tone={tone}
    onAction={async () => { router.push(moveHref(m)) }} /></Write>
}

function Moves({ moves }: { moves: AuditMove[] }) {
  return (
    <AuroraBorder className="w-full" strong>
      <div className="grid gap-4 rounded-[28px] bg-[var(--bg)] p-5 sm:p-7">
        <div className="flex items-center gap-2 text-[14px] font-semibold"><Icon name="target" className="!size-5" />Your three moves</div>
        <ol className="grid gap-3 md:grid-cols-3">
          {moves.map((m, i) => (
            <li key={m.key} className={cn('grid content-between gap-4 rounded-[22px] p-5', i === 0 ? 'bg-[var(--lime)]' : 'bg-[var(--stage)]')}>
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <span className="disp text-[30px] font-extrabold leading-none">{i + 1}</span>
                  <span className="grid size-9 place-items-center rounded-full bg-[var(--bg)]"><Icon name={MODULE_ICON[m.module]} className="!size-4" /></span>
                </div>
                <div className="text-[17px] font-bold leading-snug">{m.title}</div>
                <div className="text-[14px] text-[var(--ink2)]">{m.line}</div>
              </div>
              <Go m={m} />
            </li>
          ))}
        </ol>
      </div>
    </AuroraBorder>
  )
}

function UgcGap({ a }: { a: Audit }) {
  const u = a.ugc!
  const m = a.moves?.find((x) => x.key === 'ugc') ?? { key: 'ugc', module: 'match', cta: 'Book creators', title: '', line: '', params: { goal: 'content' } } as AuditMove
  if (u.state === 'unreadable' || u.brand_pct == null) {
    return <Card icon="users" title="People in your feed"><p className="text-[14px] text-[var(--mute)]">Instagram did not describe enough of your posts to measure this. We never guess.</p></Card>
  }
  const ready = u.state === 'ready'
  return (
    <Card icon="users" title="People in your feed" sub={`Real people or creators, in ${u.brand_known} of your posts Instagram described`}>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
        <Big value={`${u.brand_pct}%`} label="Your feed" />
        {ready && <Big value={`${u.peer_top_pct}%`} label="Top brands like you" muted />}
        {ready && u.peer_ugc_lift_pct != null && u.peer_ugc_lift_pct > 0 && <Big value={`+${u.peer_ugc_lift_pct}%`} label="Engagement when people show" muted />}
      </div>
      <div className="pb-6 pt-2"><SloshBar value={u.brand_pct} marker={ready ? u.peer_top_pct : null} markerLabel={ready ? `Top ${u.peer_top_pct}%` : undefined} /></div>
      {ready ? (
        <ul className="flex flex-wrap gap-2">
          {(u.leaders ?? []).map((l) => (
            <li key={l.username} className="flex items-center gap-2 rounded-full bg-[var(--stage)] py-1 pl-1 pr-3 text-[13px] font-semibold">
              <Avatar src={l.logo} name={l.username} size={24} />@{l.username}<b>{l.pct}%</b>
            </li>
          ))}
        </ul>
      ) : <NoPeers n={u.peers_n} />}
      <div><Go m={m} tone="lime" /></div>
    </Card>
  )
}

function NoPeers({ n }: { n: number }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-[var(--stage)] p-4 text-[14px]">
      <Icon name="alert" className="mt-0.5 !size-4 flex-none" />
      <span>We have read {n === 0 ? 'no' : `only ${n}`} brand{n === 1 ? '' : 's'} like yours so far, too few to benchmark. Your own number is real; the comparison comes when we have three.</span>
    </div>
  )
}

function Earned({ a }: { a: Audit }) {
  const e = a.earned!
  return (
    <RidgeCard lime className="min-h-[260px]">
      <div className="grid h-full content-between gap-4 p-6 sm:p-7">
        <div className="flex items-center gap-2 text-[14px] font-semibold"><Icon name="coins" className="!size-5" />Earned creator value</div>
        {e.state === 'ready' ? (
          <>
            <div>
              <div className="disp text-[44px] font-extrabold leading-none sm:text-[52px]">{dirhams(e.total_cents)}</div>
              <div className="mt-2 text-[14px] font-semibold text-[var(--ink2)]">Estimate. What {e.posts} creator post{e.posts === 1 ? '' : 's'} about you would cost at our rates.</div>
            </div>
            <ul className="grid gap-1 text-[13px] text-[var(--ink2)]">
              <li>{e.priced_exact} at the creator&apos;s own rate</li>
              {!!e.priced_by_band && <li>{e.priced_by_band} at the typical rate for their size</li>}
              {!!e.unpriced && <li>{e.unpriced} not priced, size unknown</li>}
            </ul>
          </>
        ) : e.state === 'hidden' ? (
          <div className="text-[16px] font-semibold">{e.posts} creator posts about you. Ask us for their value.</div>
        ) : (
          <div className="grid gap-1"><div className="disp text-[40px] font-extrabold leading-none">0</div><div className="text-[14px] text-[var(--ink2)]">No creator posts about you yet. That is the opening.</div></div>
        )}
      </div>
    </RidgeCard>
  )
}

function Wins({ a }: { a: Audit }) {
  const w = a.wins!
  const plan = a.moves?.find((m) => m.module === 'planner') ?? { key: 'plan', module: 'planner', cta: 'Plan this', title: '', line: '', params: {} } as AuditMove
  const brief = a.moves?.find((m) => m.module === 'briefs') ?? { key: 'brief', module: 'briefs', cta: 'Brief this', title: '', line: '', params: {} } as AuditMove
  const hooks = w.hooks
  return (
    <Card icon="chart" title="What wins in your category" sub={w.state === 'ready' ? `${w.posts_n} posts from ${w.peers_n} brands, each against its own average` : undefined}
      right={w.state === 'ready' ? <Go m={plan} /> : undefined}>
      {w.state === 'ready' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {(w.dims ?? []).filter((d) => d.lift_pct > 0).map((d) => (
            <div key={d.dim} className="grid content-between gap-3 rounded-[20px] border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--mute)]"><Icon name={DIM[d.dim].icon} className="!size-4" />{DIM[d.dim].label}</div>
              <div>
                <div className="text-[17px] font-bold leading-snug">{d.winner}</div>
                <div className="disp text-[30px] font-extrabold leading-none">+{d.lift_pct}%</div>
              </div>
              {d.brand_share_pct != null && (
                <div className="grid gap-1.5 text-[12px] font-semibold text-[var(--mute)]">
                  <Share label="You" v={d.brand_share_pct} />
                  {d.peer_share_pct != null && <Share label="Them" v={d.peer_share_pct} dim />}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : <NoPeers n={w.peers_n} />}
      {hooks && (hooks.peers.length > 0 || hooks.brand.length > 0) && (
        <div className="grid gap-4 border-t border-[var(--line)] pt-5 md:grid-cols-2">
          <HookList title="Opening lines that win for them" items={hooks.peers} />
          <HookList title="Your best opening lines" items={hooks.brand} />
          <div className="md:col-span-2"><Go m={brief} /></div>
        </div>
      )}
    </Card>
  )
}

function Share({ label, v, dim }: { label: string; v: number; dim?: boolean }) {
  return (
    <div className="grid grid-cols-[38px_1fr_34px] items-center gap-2">
      <span>{label}</span>
      <span className="h-2 overflow-hidden rounded-full bg-[var(--stage)]"><span className={cn('block h-full rounded-full', dim ? 'bg-[var(--line2)]' : 'bg-[var(--ink)]')} style={{ width: `${v}%` }} /></span>
      <span className="text-right">{v}%</span>
    </div>
  )
}

function HookList({ title, items }: { title: string; items: AuditHook[] }) {
  if (!items.length) return null
  return (
    <div className="grid content-start gap-2">
      <div className="text-[13px] font-semibold text-[var(--mute)]">{title}</div>
      {items.map((h) => (
        <a key={h.url} href={h.url} target="_blank" rel="noreferrer" className="grid grid-cols-[52px_1fr] items-start gap-3 rounded-2xl bg-[var(--stage)] p-3 hover:bg-[var(--lime2)]">
          <span className="disp text-[20px] font-extrabold leading-tight">{h.x_avg}x</span>
          <span className="min-w-0">
            <span className="block break-words text-[14px] font-semibold leading-snug" dir="auto">{h.hook}</span>
            <span className="mt-1 flex flex-wrap gap-1.5 text-[12px] text-[var(--mute)]">
              {h.username && <span>@{h.username}</span>}{h.style && <span className="rounded-full bg-[var(--bg)] px-2">{h.style}</span>}
            </span>
          </span>
        </a>
      ))}
    </div>
  )
}

function Price({ c, hidden }: { c: AuditCreator; hidden?: boolean }) {
  if (!c.bookable) return <span className="text-[12px] font-semibold text-[var(--mute)]">Not in our network</span>
  if (c.from_cents == null || hidden) return <span className="text-[12px] font-semibold text-[var(--mute)]">Price on request</span>
  return <span className="text-[13px] font-bold">from {dirhams(c.from_cents)}</span>
}

function Collabs({ a }: { a: Audit }) {
  const col = a.collabs!
  const m = a.moves?.find((x) => x.key === 'rebook')
  return (
    <Card icon="swap" title="Your past collabs, scored" sub={col.baseline_er_pct != null ? `Against your own average of ${col.baseline_er_pct}% engagement` : undefined}>
      {col.state === 'none' ? (
        <p className="text-[14px] text-[var(--mute)]">No creator has co-posted with you or tagged you in the posts we read.</p>
      ) : (
        <ul className="grid gap-2">
          {col.items.slice(0, 6).map((c) => (
            <li key={c.username} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-2xl border border-[var(--line)] p-3">
              <Avatar src={c.avatar} name={c.username} size={40} />
              <div className="min-w-0">
                <div className="truncate text-[14px] font-bold">@{c.username}</div>
                <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-[var(--mute)]">
                  <span>{c.posts} post{c.posts === 1 ? '' : 's'}</span>{c.followers != null && <span>{compactNum(c.followers)}</span>}<Price c={c} hidden={a.prices_hidden} />
                </div>
              </div>
              <div className="grid justify-items-end gap-1">
                {c.lift_pct != null && <span className="disp text-[18px] font-extrabold">{c.lift_pct > 0 ? '+' : ''}{c.lift_pct}%</span>}
                {c.verdict && <span className={cn('rounded-full px-2.5 py-0.5 text-[12px] font-bold', c.verdict === 'rebook' ? 'bg-[var(--lime)]' : 'bg-[var(--stage)] text-[var(--mute)]')}>{c.verdict === 'rebook' ? 'Rebook' : 'Drop'}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {m && <div><Go m={m} tone="lime" /></div>}
    </Card>
  )
}

function Love({ a }: { a: Audit }) {
  const l = a.love!
  const router = useRouter()
  return (
    <Card icon="heart" title="Creators who already love you" sub={l.state === 'ready' ? `${l.total} in our network tagged, mentioned or commented` : undefined}>
      {l.state === 'none' ? (
        <p className="text-[14px] text-[var(--mute)]">None of the creators we book has tagged or commented on you yet. Creator Match finds ones who fit.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {l.items.slice(0, 6).map((c) => (
            <li key={c.username} className="grid gap-3 rounded-[20px] bg-[var(--stage)] p-4">
              <div className="flex items-center gap-3">
                <Avatar src={c.avatar} name={c.username} size={44} />
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-bold">@{c.username}</div>
                  <div className="text-[12px] text-[var(--mute)]">{compactNum(c.followers)} followers</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(c.signals ?? []).map((s) => <span key={s} className="rounded-full bg-[var(--bg)] px-2.5 py-0.5 text-[12px] font-semibold">{SIGNAL[s] ?? s}</span>)}
              </div>
              <div className="flex items-center justify-between gap-2">
                <Price c={c} hidden={a.prices_hidden} />
                <Write><button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)]"
                  onClick={() => router.push(`/match?from=audit&handles=${encodeURIComponent(c.username)}`)}>Book<Icon name="right" className="!size-4" /></button></Write>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

/* ── pieces ────────────────────────────────────────────────────────────── */

function Card({ icon, title, sub, right, children }: { icon: string; title: string; sub?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="card grid content-start gap-5 p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-10 flex-none place-items-center rounded-xl bg-[var(--stage)]"><Icon name={icon} className="!size-5" /></span>
          <div>
            <h3 className="text-[18px] font-bold leading-tight">{title}</h3>
            {sub && <p className="mt-0.5 text-[13px] text-[var(--mute)]">{sub}</p>}
          </div>
        </div>
        {right}
      </div>
      {children}
    </div>
  )
}

function Big({ value, label, muted }: { value: string; label: string; muted?: boolean }) {
  return (
    <div>
      <div className={cn('disp font-extrabold leading-none', muted ? 'text-[34px] text-[var(--ink2)]' : 'text-[56px]')}>{value}</div>
      <div className="mt-1 text-[13px] font-semibold text-[var(--mute)]">{label}</div>
    </div>
  )
}
