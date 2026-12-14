'use client'

/**
 * What each paid refresh delivered: the latest stored read against the one before it.
 * Competitors: per rival, new creators, new creator posts, engagement change, and one move.
 * Mentions: new posts, new creators not yet worked with, sentiment shift, top new post.
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDownRight, ArrowUpRight, Bell, ChevronDown, Eye, Heart, Minus, Sparkles, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { compactNum, dirhams } from '@/services/ssApi'
import { PRICES, sinceApi, type RivalSince, type SinceCreator } from '@/services/ssSinceRead'
import { ActionButton, AuroraBorder, RidgeCard, ssToast } from '../../mf'
import { Avatar, Write } from '../../ui'

const day = (s?: string | null) => s ? new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''
const Money = ({ v }: { v: string }) => <>{v.split('⃃').map((p, i) => i === 0 ? p : <React.Fragment key={i}><span className="mr-px text-[.7em] font-semibold">⃃</span>{p}</React.Fragment>)}</>

function Head({ title, since, read, price }: { title: string; since?: string | null; read?: string | null; price: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div className="grid gap-0.5">
        <h2 className="disp text-[22px] font-extrabold leading-tight">{title}</h2>
        {read && <span className="text-[12px] text-[var(--mute)]">{since ? `${day(since)} to ${day(read)}` : `Read ${day(read)}`}</span>}
      </div>
      <span className="chip !py-1 text-[12px]">{price}</span>
    </div>
  )
}

function FirstRead({ line }: { line: string }) {
  return (
    <AuroraBorder radius={24}>
      <div className="flex items-center gap-4 rounded-[24px] bg-[var(--bg)] p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--lime)]"><Sparkles className="size-5 text-[#0d0f12]" aria-hidden="true" /></span>
        <div className="grid gap-0.5">
          <span className="text-[15px] font-semibold">First read saved</span>
          <span className="text-[13px] text-[var(--mute)]">{line}</span>
        </div>
      </div>
    </AuroraBorder>
  )
}

function Stack({ cs, size = 26 }: { cs: SinceCreator[]; size?: number }) {
  return <span className="flex">{cs.slice(0, 4).map((c, i) => <span key={c.username} className="rounded-full ring-2 ring-[var(--bg)]" style={{ marginLeft: i ? -size / 3 : 0 }}><Avatar src={c.avatar_url} name={c.username} size={size} /></span>)}</span>
}

function Delta({ v, unit = '' }: { v: number | null | undefined; unit?: string }) {
  if (v == null) return <span className="text-[var(--mute)]">n/a</span>
  const I = v > 0 ? ArrowUpRight : v < 0 ? ArrowDownRight : Minus
  return <span className={cn('inline-flex items-center gap-0.5 tabular-nums', v > 0 ? 'text-[#1f8a4c]' : v < 0 ? 'text-[#c0392b]' : 'text-[var(--mute)]')}><I className="size-4" aria-hidden="true" />{Math.abs(v)}{unit}</span>
}

function PriceBtn({ c, book, why, size }: { c: SinceCreator; book?: boolean; why: string; size?: number }) {
  return (
    <Write>
      <ActionButton label={book ? 'Book' : 'Get pricing'} busyLabel="Sending" doneLabel="Sent" tone={book ? undefined : 'lime'} icon="none" size={size}
        onAction={async () => { await sinceApi.price(c, why); ssToast(book ? `Booking request for @${c.username} sent` : 'Pricing request sent') }} />
    </Write>
  )
}

function Expand({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">{children}</motion.div>
      )}
    </AnimatePresence>
  )
}

/* ── competitors ─────────────────────────────────────────────────────── */
export function CompetitorsSinceStrip() {
  const q = useQuery({ queryKey: ['ss', 'since', 'competitors'], queryFn: sinceApi.competitors, staleTime: 60_000 })
  const [open, setOpen] = React.useState<string | null>(null)
  if (!q.data) return null
  const d = q.data
  const p = PRICES.competitors
  return (
    <section className="grid min-w-0 gap-4" aria-label="Since last read">
      <Head title="Since last read" since={d.since} read={d.read_at} price={`${p.monthly} credits ${p.unit} a month`} />
      {d.first_read ? <FirstRead line="Your next refresh shows the creators they booked, their new posts and their engagement change." /> : (
        <>
          {d.alerts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {d.alerts.slice(0, 4).map((a, i) => (
                <span key={i} className="flex min-w-0 items-center gap-2 rounded-full bg-[var(--stage)] px-3 py-1.5 text-[12px] font-semibold">
                  <Bell className="size-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{a.line}</span>
                </span>
              ))}
            </div>
          )}
          <div className="grid gap-3 lg:grid-cols-3">
            {d.rivals.map((r) => <RivalCard key={r.username} r={r} open={open === r.username} onToggle={() => setOpen(open === r.username ? null : r.username)} />)}
          </div>
        </>
      )}
    </section>
  )
}

function RivalCard({ r, open, onToggle }: { r: RivalSince; open: boolean; onToggle: () => void }) {
  const cs = r.new_creators || []
  const quiet = !r.first_read && !cs.length && !r.new_posts && !r.er_change
  return (
    <div className={cn('grid content-start gap-4 rounded-[24px] border border-[var(--line)] bg-[var(--bg)] p-4', open && 'ring-2 ring-[var(--ink)]')}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 items-center gap-3 text-left">
        <Avatar src={r.logo_url} name={r.username} size={36} />
        <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{r.username}</span>
        {cs.length > 0 && <ChevronDown className={cn('size-4 shrink-0 transition', open && 'rotate-180')} aria-hidden="true" />}
      </button>
      {r.first_read ? <span className="text-[13px] text-[var(--mute)]">First read saved</span> : quiet ? <span className="text-[13px] text-[var(--mute)]">No change since last read</span> : (
        <div className="grid grid-cols-3 gap-2">
          <Tile icon={Users} n={`+${r.new_creators_count || 0}`} l="creators">{cs.length > 0 && <Stack cs={cs} size={20} />}</Tile>
          <Tile icon={Eye} n={String(r.new_posts || 0)} l="new posts" />
          <Tile icon={Heart} n={<Delta v={r.er_change} unit=" pt" />} l="engagement" />
        </div>
      )}
      {r.your_move && (
        <div className="flex items-center gap-3 rounded-[18px] bg-[var(--stage)] p-3">
          <Avatar src={r.your_move.creator.avatar_url} name={r.your_move.creator.username} size={32} />
          <div className="grid min-w-0 flex-1 leading-tight">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--mute)]">Your move</span>
            <span className="truncate text-[13px] font-semibold">@{r.your_move.creator.username}</span>
          </div>
          <PriceBtn c={r.your_move.creator} book={r.your_move.kind === 'book'} why={`Competitors: ${r.username} booked them`} size={36} />
        </div>
      )}
      <Expand show={open && cs.length > 0}>
        <div className="grid gap-2">
          {cs.map((c) => (
            <div key={c.username} className="flex items-center gap-3">
              <Avatar src={c.avatar_url} name={c.username} size={30} />
              <span className="grid min-w-0 flex-1 leading-tight"><span className="truncate text-[13px] font-semibold">@{c.username}</span><span className="text-[11px] text-[var(--mute)]">{c.followers ? compactNum(c.followers) : ''}</span></span>
              {c.profile_id && <PriceBtn c={c} book={c.in_our_network} why={`Competitors: ${r.username} booked them`} size={32} />}
            </div>
          ))}
        </div>
      </Expand>
    </div>
  )
}

function Tile({ icon: I, n, l, children }: { icon: typeof Users; n: React.ReactNode; l: string; children?: React.ReactNode }) {
  return (
    <div className="grid min-w-0 content-start gap-1 rounded-[16px] bg-[var(--stage)] p-2.5">
      <span className="flex items-center justify-between gap-1"><I className="size-3.5 text-[var(--mute)]" aria-hidden="true" />{children}</span>
      <span className="disp text-[20px] font-extrabold leading-none tabular-nums">{n}</span>
      <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-[var(--mute)]">{l}</span>
    </div>
  )
}

/* ── mentions ────────────────────────────────────────────────────────── */
export function MentionsSinceStrip() {
  const q = useQuery({ queryKey: ['ss', 'since', 'mentions'], queryFn: sinceApi.mentions, staleTime: 60_000 })
  if (!q.data) return null
  const d = q.data
  const p = PRICES.mentions
  const s = d.sentiment
  const shift = s?.now != null && s?.before != null ? s.now - s.before : null
  const cs = d.new_creators || []
  return (
    <section className="grid min-w-0 gap-4" aria-label="New since last read">
      <Head title="New since last read" since={d.since} read={d.read_at} price={`${p.monthly} credits a month`} />
      {d.first_read ? <FirstRead line={`${d.total} mentions from ${d.creators_total} creators on file. Your next refresh shows only what is new.`} /> : (
        <>
          <RidgeCard className="h-[112px] sm:h-[120px]">
            <div className="flex h-full items-center gap-5 overflow-hidden px-5 sm:gap-12 sm:px-8">
              <Num n={String(d.new_posts || 0)} l="new posts" />
              <Num n={<Money v={dirhams(d.new_value_cents || 0, { compact: true })} />} l="worth" />
              <Num n={`+${d.new_creators_count || 0}`} l="new creators" />
              <span className="hidden sm:contents"><Num n={<Delta v={shift} />} l={`sentiment ${s?.now ?? ''}`} /></span>
            </div>
          </RidgeCard>
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="grid content-start gap-2 rounded-[24px] border border-[var(--line)] bg-[var(--bg)] p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--mute)]">Not worked with yet</span>
              {cs.length === 0 ? <span className="py-3 text-[13px] text-[var(--mute)]">Every new post came from a creator you know</span> : cs.map((c) => (
                <div key={c.username} className="flex items-center gap-3 rounded-[16px] bg-[var(--stage)] p-2.5">
                  <Avatar src={c.avatar_url} name={c.username} size={34} />
                  <span className="grid min-w-0 flex-1 leading-tight"><span className="truncate text-[14px] font-semibold">@{c.username}</span><span className="text-[11px] text-[var(--mute)]">{c.followers ? compactNum(c.followers) : ''}</span></span>
                  {c.profile_id && <PriceBtn c={c} book={c.in_our_network} why="Mentions: posted about us unpaid" size={34} />}
                </div>
              ))}
            </div>
            {d.top_post && (
              <a href={d.top_post.url} target="_blank" rel="noreferrer" className="group relative block min-h-[220px] overflow-hidden rounded-[24px] bg-[var(--stage)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {d.top_post.media && <img src={d.top_post.media} alt="" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-[1.03]" loading="lazy" />}
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
                  <span className="grid leading-tight"><span className="text-[11px] font-semibold uppercase tracking-wide opacity-80">Top new post</span><span className="text-[14px] font-semibold">@{d.top_post.username}</span></span>
                  <span className="disp text-[22px] font-extrabold tabular-nums">{compactNum(d.top_post.views ?? d.top_post.likes ?? 0)}<span className="ml-1 text-[11px] font-semibold opacity-80">{d.top_post.views != null ? 'views' : 'likes'}</span></span>
                </span>
              </a>
            )}
          </div>
        </>
      )}
    </section>
  )
}

function Num({ n, l }: { n: React.ReactNode; l: string }) {
  return (
    <div className="grid min-w-0 gap-1">
      <span className="disp truncate text-[24px] font-extrabold leading-none tabular-nums sm:text-[36px]">{n}</span>
      <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-[var(--mute)]">{l}</span>
    </div>
  )
}
