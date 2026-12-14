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
        <p className="text-[13px] text-[var(--mute)]">Ready in a few minutes.</p>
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
          <div className="text-[16px] font-semibold">Your audit arrives with the next refresh</div>
          <div className="text-[14px] text-[var(--mute)]">Tap Refresh now above.</div>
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
        <h2 className="disp text-[28px] font-extrabold leading-tight sm:text-[34px]">Your creator audit</h2>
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
    <section className="grid gap-10 sm:gap-14" aria-label="Creator audit">
      <Header a={a} />
      {a.moves && a.moves.length > 0 && <Moves moves={a.moves} />}
      <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
        <UgcGap a={a} />
        <Earned a={a} />
      </div>
      <Wins a={a} />
      <Hooks a={a} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Collabs a={a} />
        <Love a={a} />
      </div>
    </section>
  )
}

function Go({ m, tone }: { m: AuditMove; tone?: 'lime' | 'ink' }) {
  const router = useRouter()
  return <Write><ActionButton label={m.cta} busyLabel="Opening" doneLabel="Opening" icon="none" resetAfter={2} tone={tone}
    onAction={async () => { const h = moveHref(m); if (h.startsWith('/ss-preview')) window.location.assign(h); else router.push(h) }} /></Write>
}

function Moves({ moves }: { moves: AuditMove[] }) {
  return (
    <AuroraBorder className="w-full max-w-full overflow-hidden" strong>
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
    return <Card icon="users" title="People in your feed" tall><p className="text-[14px] text-[var(--mute)]">Ready after your next refresh.</p></Card>
  }
  const ready = u.state === 'ready'
  return (
    <Card icon="users" title="People in your feed" tall>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
        <Big value={`${u.brand_pct}%`} label="Your feed" />
        {ready && <Big value={`${u.peer_top_pct}%`} label="Top brands like you" muted />}
              </div>
      <div className="pb-6 pt-2"><SloshBar value={u.brand_pct} marker={ready ? u.peer_top_pct : null} markerLabel={ready ? `Top ${u.peer_top_pct}%` : undefined} /></div>
      {!ready && <NoPeers n={u.peers_n} />}
      <div><Go m={m} tone="lime" /></div>
    </Card>
  )
}

function NoPeers({ n }: { n: number }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-[var(--stage)] p-4 text-[14px]">
      <Icon name="chart" className="mt-0.5 !size-4 flex-none" />
      <span>Category benchmark coming soon.</span>
    </div>
  )
}

function Earned({ a }: { a: Audit }) {
  const e = a.earned!
  return (
    <RidgeCard lime className="h-full min-h-[360px]">
      <div className="grid h-full content-between gap-4 p-6 sm:p-7">
        <div className="flex items-center gap-2 text-[14px] font-semibold"><Icon name="coins" className="!size-5" />Earned creator value</div>
        {e.state === 'ready' ? (
          <>
            <div>
              <div className="disp text-[52px] font-extrabold leading-none sm:text-[72px]">{dirhams(e.total_cents)}</div>
              <div className="mt-2 text-[14px] font-semibold text-[var(--ink2)]">Earned from creators</div>
            </div>
          </>
        ) : e.state === 'hidden' ? (
          <div className="text-[16px] font-semibold">{e.posts} creator posts about you</div>
        ) : (
          <div className="grid gap-1"><div className="disp text-[40px] font-extrabold leading-none">0</div><div className="text-[14px] text-[var(--ink2)]">Creator posts about you</div></div>
        )}
      </div>
    </RidgeCard>
  )
}

function Wins({ a }: { a: Audit }) {
  const w = a.wins!
  const plan = a.moves?.find((m) => m.module === 'planner') ?? { key: 'plan', module: 'planner', cta: 'Plan this', title: '', line: '', params: {} } as AuditMove
  const dims = (w.dims ?? []).filter((d) => d.lift_pct > 0)
  return (
    <Card icon="chart" title="What wins in your category" right={w.state === 'ready' ? <Go m={plan} /> : undefined}>
      {w.state === 'ready' ? (
        <ul className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {dims.map((d) => (
            <li key={d.dim} className="grid min-w-0 gap-2" title={`${DIM[d.dim].label}: ${d.winner}. You ${d.brand_share_pct ?? '?'}%, them ${d.peer_share_pct ?? '?'}%`}>
              <div className="disp text-[40px] font-extrabold leading-none">+{d.lift_pct}%</div>
              <div className="truncate text-[15px] font-bold">{d.winner}</div>
              {d.brand_share_pct != null && <Dots you={d.brand_share_pct} them={d.peer_share_pct} />}
            </li>
          ))}
        </ul>
      ) : <NoPeers n={w.peers_n} />}
    </Card>
  )
}

/** You vs them on one track: ink dot is you, hollow dot is them. Numbers on hover. */
function Dots({ you, them }: { you: number; them?: number | null }) {
  return (
    <div className="relative mt-1 h-3 w-full max-w-[140px]" aria-label={`You ${you}%${them != null ? `, them ${them}%` : ''}`}>
      <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[var(--line)]" />
      {them != null && <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--mute)] bg-[var(--bg)]" style={{ left: `${them}%` }} />}
      <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--ink)]" style={{ left: `${you}%` }} />
    </div>
  )
}

function Hooks({ a }: { a: Audit }) {
  const h = a.wins?.hooks
  const [all, setAll] = React.useState(false)
  if (!h || (!h.peers.length && !h.brand.length)) return null
  const brief = a.moves?.find((m) => m.module === 'briefs') ?? { key: 'brief', module: 'briefs', cta: 'Brief this', title: '', line: '', params: {} } as AuditMove
  const more = h.peers.length + h.brand.length > 2
  return (
    <section className="grid gap-6" aria-label="Hooks">
      <div className="grid gap-6 md:grid-cols-2">
        {h.peers[0] && <Quote h={h.peers[0]} label="Top in your category" lime />}
        {h.brand[0] && <Quote h={h.brand[0]} label="Your top hook" />}
      </div>
      {all && (
        <div className="grid gap-4 md:grid-cols-2">
          <HookList title="Category" items={h.peers.slice(1)} />
          <HookList title="Yours" items={h.brand.slice(1)} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Go m={brief} />
        {more && <button type="button" onClick={() => setAll(!all)} className="text-[14px] font-semibold underline-offset-4 hover:underline">{all ? 'Show less' : 'See all'}</button>}
      </div>
    </section>
  )
}

function Quote({ h, label, lime }: { h: AuditHook; label: string; lime?: boolean }) {
  return (
    <a href={h.url} target="_blank" rel="noreferrer" className={cn('grid min-w-0 content-between gap-6 rounded-[28px] p-7 sm:p-9', lime ? 'bg-[var(--lime)]' : 'bg-[var(--stage)]')}>
      <span className="text-[13px] font-semibold text-[var(--ink2)]">{label}</span>
      <span dir="auto" className="disp break-words text-[24px] font-extrabold leading-tight sm:text-[30px]">&ldquo;{h.hook}&rdquo;</span>
      <span className="flex items-center gap-3 text-[14px] font-semibold"><b className="disp text-[22px]">{h.x_avg}x</b>{h.username && <span className="text-[var(--ink2)]">@{h.username}</span>}</span>
    </a>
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

function BookBtn({ c, hidden, label = 'Book' }: { c: AuditCreator; hidden?: boolean; label?: string }) {
  const router = useRouter()
  const price = c.bookable && c.from_cents != null && !hidden ? ` ${dirhams(c.from_cents)}` : ''
  if (!c.bookable) return <span className="inline-flex h-9 items-center text-[13px] font-semibold text-[var(--mute)]">Not in network</span>
  return <Write><button type="button" className="inline-flex h-9 max-w-full items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)]"
    onClick={() => router.push(`/match?from=audit&handles=${encodeURIComponent(c.username)}`)}>{label}{price}</button></Write>
}

function Tile({ c, stat, hidden, label, good }: { c: AuditCreator; stat: string; hidden?: boolean; label?: string; good?: boolean }) {
  return (
    <li className="grid min-w-0 justify-items-center gap-3 rounded-[22px] bg-[var(--stage)] p-5 text-center">
      <Avatar src={c.avatar} name={c.username} size={64} />
      <div className="w-full truncate text-[14px] font-bold">@{c.username}</div>
      <div className={cn('disp text-[18px] font-extrabold leading-none', good === false && 'text-[var(--mute)]')}>{stat}</div>
      <BookBtn c={c} hidden={hidden} label={label} />
    </li>
  )
}

function Collabs({ a }: { a: Audit }) {
  const col = a.collabs!
  const m = a.moves?.find((x) => x.key === 'rebook')
  return (
    <Card icon="swap" title="Your past collabs" right={m ? <Go m={m} tone="lime" /> : undefined}>
      {col.state === 'none' ? (
        <p className="text-[14px] text-[var(--mute)]">Your first collab starts here.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
          {col.items.slice(0, 6).map((c) => (
            <Tile key={c.username} c={c} hidden={a.prices_hidden} label={c.verdict === 'rebook' ? 'Rebook' : 'Book'}
              good={c.lift_pct == null ? undefined : c.lift_pct > 0}
              stat={c.lift_pct != null ? `${c.lift_pct > 0 ? '+' : ''}${c.lift_pct}%` : 'Collab'} />
          ))}
        </ul>
      )}
    </Card>
  )
}

function Love({ a }: { a: Audit }) {
  const l = a.love!
  return (
    <Card icon="heart" title="Creators who love you">
      {l.state === 'none' ? (
        <p className="text-[14px] text-[var(--mute)]">Creator Match finds your best fits.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
          {l.items.slice(0, 6).map((c) => <Tile key={c.username} c={c} hidden={a.prices_hidden} stat={SIGNAL[(c.signals ?? [])[0]] ?? 'Fan'} />)}
        </ul>
      )}
    </Card>
  )
}

/* ── pieces ────────────────────────────────────────────────────────────── */

function Card({ icon, title, sub, right, tall, children }: { icon: string; title: string; sub?: string; right?: React.ReactNode; tall?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn('card grid h-full min-w-0 content-start gap-6 p-6 sm:p-8', tall && 'min-h-[360px]')}>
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
