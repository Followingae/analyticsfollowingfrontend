'use client'

/**
 * Account Intelligence: every Instagram connection state, the connected bar (Change account,
 * Re-read, Disconnect) and the findings that open a creator shortlist.
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { compactNum, ssApi, ssRaw, SsCreditsError, type AccountStatus } from '@/services/ssApi'
import { FX_FINDINGS, sellApi, type Findings } from '@/services/ssSell'
import { FindingCard, ShortlistSheet, FX_SHORTLIST } from '../../sell'
import { Avatar, Icon, Write, handleSsError, useSsInvalidate } from '../../ui'
import { ActionButton } from '../../mf'
import { handleError } from '../AccountModule'

/* ── review fixtures ───────────────────────────────────────────────────── */

const FX_HANDLE = 'pizzahutuae'
export function reviewStatus(state: string): AccountStatus | null {
  const base: AccountStatus = { state: 'none', username: null, avatar: null, posts_read: 0, posts_total: 60 }
  switch (state) {
    case 'not_connected': case 'out_of_credits': return base
    case 'reading': return { ...base, state: 'reading', username: FX_HANDLE, posts_read: 23 }
    case 'not_found': return { ...base, state: 'failed', username: 'pizzahut_uaee', reason: 'not_found' }
    case 'private': return { ...base, state: 'failed', username: FX_HANDLE, reason: 'private' }
    case 'read_failed': return { ...base, state: 'failed', username: FX_HANDLE, reason: 'read_failed' }
    default: return { ...base, state: 'ready', username: FX_HANDLE, followers: 214000, posts_read: 58 }
  }
}

/* ── frame shared by every not-yet-connected state ─────────────────────── */

function Frame({ children, aside }: { children: React.ReactNode; aside: React.ReactNode }) {
  return (
    <section className="stage grid items-center gap-6 p-4 sm:p-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-10">
      <div className="grid justify-items-start gap-4 rounded-[28px] border border-[var(--line)] bg-[var(--bg)] p-7 sm:p-8">{children}</div>
      <div className="grid gap-3">{aside}</div>
    </section>
  )
}

const WHAT_YOU_GET = [
  ['spark', 'Findings a strategist would give you', 'What to post more of, when, and where creators would lift you most.'],
  ['clock', 'Your best time to post', 'Day and hour, Dubai time, from your own engagement.'],
  ['chart', 'What lifts your reach', 'Formats, captions and collabs, measured against your own posts.'],
] as const

function WhatYouGet({ dim }: { dim?: boolean }) {
  return (
    <>
      {WHAT_YOU_GET.map(([icon, t, l], i) => (
        <div key={t} className={cn('flex items-start gap-4 rounded-[24px] p-5', i === 0 ? 'bg-[var(--lime2)]' : 'bg-[var(--bg)]', dim && 'opacity-60')}>
          <span className="grid size-10 flex-none place-items-center rounded-xl border border-[var(--line)] bg-[var(--bg)]"><Icon name={icon} /></span>
          <div><div className="text-[16px] font-semibold">{t}</div><div className="text-[14px] text-[var(--ink2)]">{l}</div></div>
        </div>
      ))}
    </>
  )
}

function HandleField({ value, onChange, err }: { value: string; onChange: (v: string) => void; err: string | null }) {
  return (
    <label className="grid w-full gap-1.5 text-[13px] font-semibold text-[var(--mute)]">
      Your Instagram handle
      <span className={cn('flex h-12 items-center rounded-full border px-4 text-[16px] text-[var(--ink)] focus-within:border-[var(--ink)]', err ? 'border-[#d4483b]' : 'border-[var(--line)]')}>
        <span className="text-[var(--mute)]">@</span>
        <input data-ig-handle value={value} aria-invalid={!!err} onChange={(e) => onChange(e.target.value.replace(/^@/, '').trim().toLowerCase())} placeholder="yourbrand"
          className="h-full w-full bg-transparent pl-1 outline-none" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
      </span>
      {err && <span role="alert" className="text-[13px] font-semibold text-[#d4483b]">{err}</span>}
    </label>
  )
}

/** Not connected, wrong handle, private, read failed and out of credits: one form, the right words. */
export function ConnectScreen({ status, onChanged, review }: { status: AccountStatus; onChanged: () => void; review?: string | null }) {
  const reason = status.state === 'failed' ? status.reason || 'read_failed' : null
  const [handle, setHandle] = React.useState(reason === 'read_failed' ? '' : status.username || '')
  const [err, setErr] = React.useState<string | null>(null)
  const [short, setShort] = React.useState<SsCreditsError | null>(review === 'out_of_credits' ? new SsCreditsError('Not enough credits', 80, 12) : null)
  const invalidate = useSsInvalidate()

  const connect = async (h: string) => {
    const bad = handleError(h)
    if (bad) { setErr(bad); throw new Error('handle') }
    if (review) return
    try { await ssApi.account.connect(h) } catch (e) { handleSsError(e, setShort) }
    onChanged(); invalidate()
  }

  const head = short ? { icon: 'coins', title: 'You are out of credits', line: `Reading an account needs ${short.required || 'more'} credits and you have ${short.balance}. Top up and it starts straight away.` }
    : reason === 'not_found' ? { icon: 'alert', title: `We could not find @${status.username}`, line: 'Check the spelling. Handles use letters, numbers, dots and underscores, with no spaces.' }
      : reason === 'private' ? { icon: 'lock', title: `@${status.username} is private`, line: 'We read public posts only. Switch the account to public in Instagram settings, then try again. Business and Creator accounts work best.' }
        : reason === 'read_failed' ? { icon: 'refresh', title: 'We could not read your posts just now', line: `Instagram did not answer for @${status.username}. Nothing was charged. Try again in a few minutes.` }
          : { icon: 'ig', title: 'Connect your Instagram', line: 'Your first report is free. It takes 30 seconds to start and a few minutes to read your posts.' }

  return (
    <Frame aside={<WhatYouGet dim />}>
      <span className={cn('grid size-14 place-items-center rounded-2xl border border-[var(--line)]', (reason || short) && 'bg-[var(--stage)]')}><Icon name={head.icon} /></span>
      <h3 className="text-[28px] font-bold leading-[1.1]">{head.title}</h3>
      <p className="-mt-1 text-[15px] text-[var(--ink2)]">{head.line}</p>
      {short ? (
        <a href="/billing?tab=overview" className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-[14px] font-semibold text-[var(--bg)]"><Icon name="plus" className="!size-4" />Top up credits</a>
      ) : reason === 'read_failed' ? (
        <div className="flex flex-wrap gap-2">
          <Write><ActionButton label="Try again" busyLabel="Starting" doneLabel="Reading" icon="check" resetAfter={0} onAction={() => connect(status.username || '')} /></Write>
          <button type="button" className="chip" onClick={() => setHandle(' ')}>Use a different handle</button>
        </div>
      ) : null}
      {!short && (reason !== 'read_failed' || handle) && (
        <>
          <HandleField value={handle.trim()} onChange={(v) => { setHandle(v); setErr(null) }} err={err} />
          <Write><ActionButton label={reason ? 'Try this handle' : 'Connect Instagram'} busyLabel="Connecting" doneLabel="Reading" icon="check" resetAfter={0}
            onAction={() => connect(handle.trim())} /></Write>
        </>
      )}
      <p className="text-[13px] text-[var(--mute)]">Read-only, from your public profile. We never post.</p>
    </Frame>
  )
}

/** Connecting and reading, with real progress from the status poll. */
export function ReadingScreen({ status }: { status: AccountStatus }) {
  const total = status.posts_total || 60
  const read = Math.min(status.posts_read || 0, total)
  const pct = Math.max(6, Math.round((read / total) * 100))
  const steps = [['Found @' + status.username, true], [`Reading posts, ${read} of ${total}`, read > 0], ['Working out your findings', read >= total]] as const
  return (
    <Frame aside={<WhatYouGet dim />}>
      <Avatar src={status.avatar} name={status.username || 'ig'} size={56} />
      <h3 className="text-[28px] font-bold leading-[1.1]">Reading @{status.username}</h3>
      <p className="-mt-1 text-[15px] text-[var(--ink2)]">This takes a few minutes. You can leave this page; we email you when the report is ready.</p>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--stage)]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-[var(--ink)] transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </div>
      <ol className="grid gap-2 text-[14px]">
        {steps.map(([t, done]) => (
          <li key={t} className={cn('flex items-center gap-3', !done && 'text-[var(--mute)]')}>
            <span className={cn('grid size-6 place-items-center rounded-full border', done ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line2)]')}>{done && <Icon name="check" className="!size-3.5" />}</span>{t}
          </li>
        ))}
      </ol>
    </Frame>
  )
}

/* ── connected ─────────────────────────────────────────────────────────── */

export function ConnectedBar({ status, onChanged, review }: { status: AccountStatus; onChanged: () => void; review?: boolean }) {
  const [confirm, setConfirm] = React.useState<'disconnect' | 'switch' | null>(null)
  const [next, setNext] = React.useState('')
  const [err, setErr] = React.useState<string | null>(null)
  const invalidate = useSsInvalidate()
  const done = () => { setConfirm(null); onChanged(); invalidate() }

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-[22px] border border-[var(--line)] bg-[var(--bg)] px-4 py-3">
      <Avatar src={status.avatar} name={status.username || 'ig'} size={40} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-semibold">@{status.username}</div>
        <div className="text-[13px] text-[var(--mute)]">
          Connected{status.followers != null && <> · {compactNum(status.followers)} followers</>}{status.posts_read ? <> · {status.posts_read} posts read</> : null}
        </div>
      </div>
      <Write>
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[14px] font-semibold hover:bg-[var(--stage)]">
            Account<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="ss w-56 rounded-2xl p-1.5">
            <DropdownMenuItem className="rounded-xl py-2" onSelect={async () => {
              if (review) return
              try { await ssRaw('/ss/account/refresh', { method: 'POST' }); done() } catch (e) { try { handleSsError(e) } catch { /* toast shown */ } }
            }}><Icon name="refresh" className="!size-4" />Re-read now</DropdownMenuItem>
            <DropdownMenuItem className="rounded-xl py-2" onSelect={() => { setNext(''); setErr(null); setConfirm('switch') }}><Icon name="swap" className="!size-4" />Change account</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="rounded-xl py-2 text-[#d4483b]" onSelect={() => setConfirm('disconnect')}><Icon name="alert" className="!size-4" />Disconnect</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Write>

      <AlertDialog open={confirm != null} onOpenChange={(o: boolean) => !o && setConfirm(null)}>
        <AlertDialogContent className="ss rounded-[24px]">
          {confirm === 'disconnect' ? (
            <AlertDialogHeader>
              <AlertDialogTitle>Disconnect @{status.username}?</AlertDialogTitle>
              <AlertDialogDescription>Your past reports stay in your history. New reports and findings stop until you connect an account again.</AlertDialogDescription>
            </AlertDialogHeader>
          ) : (
            <AlertDialogHeader>
              <AlertDialogTitle>Change the connected account</AlertDialogTitle>
              <AlertDialogDescription>The new account replaces @{status.username}. We read it from scratch, which takes a few minutes.</AlertDialogDescription>
              <div className="pt-2"><HandleField value={next} onChange={(v) => { setNext(v); setErr(null) }} err={err} /></div>
            </AlertDialogHeader>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep @{status.username}</AlertDialogCancel>
            <AlertDialogAction className={cn('rounded-full', confirm === 'disconnect' ? 'bg-[#d4483b] hover:bg-[#b93d31]' : 'bg-[var(--ink)]')}
              onClick={async (e: React.MouseEvent) => {
                if (confirm === 'switch') {
                  const bad = handleError(next) || (next === status.username ? 'That account is already connected' : null)
                  if (bad) { e.preventDefault(); setErr(bad); return }
                  if (!review) { try { await ssApi.account.connect(next) } catch (x) { try { handleSsError(x) } catch { /* toast shown */ } } }
                } else if (!review) {
                  try { await sellApi.disconnect() } catch (x) { try { handleSsError(x) } catch { /* toast shown */ } }
                }
                done()
              }}>{confirm === 'disconnect' ? 'Disconnect' : 'Read this account'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export function FindingsSection({ review }: { review?: string | null }) {
  const q = useQuery({ queryKey: ['ss', 'account', 'findings'], queryFn: sellApi.findings, enabled: !review, staleTime: 5 * 60_000 })
  const data: Findings | undefined = review ? (review === 'connected_thin' ? { ...FX_FINDINGS, posts_read: 4, findings: [] } : FX_FINDINGS) : q.data
  const [sheet, setSheet] = React.useState(review === 'shortlist_open' || review === 'shortlist_sent' || review === 'shortlist_empty')

  if (!review && q.isLoading) return <div className="mb-8 grid gap-3 md:grid-cols-2"><Skeleton className="h-[260px] rounded-[26px] md:col-span-2" /><Skeleton className="h-[220px] rounded-[26px]" /><Skeleton className="h-[220px] rounded-[26px]" /></div>
  if (!data || (!review && q.isError)) return null
  if (!data.findings.length) {
    return (
      <section className="mb-8 flex items-center gap-4 rounded-[24px] bg-[var(--stage)] p-5">
        <Icon name="spark" />
        <p className="text-[14px] text-[var(--ink2)]">We read {data.posts_read} posts from @{data.handle}. Findings need a few more to be reliable; they appear here as you post.</p>
      </section>
    )
  }
  return (
    <section className="mb-10" aria-label="Findings">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="disp text-[28px] font-bold leading-tight">What we found</h2>
          <p className="text-[14px] text-[var(--mute)]">From your last {data.posts_read} posts. Each one comes with creators who can act on it.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {data.findings.map((f, i) => <FindingCard key={f.id} finding={f} featured={i === 0} />)}
      </div>
      {review && (
        <ShortlistSheet open={sheet} onOpenChange={setSheet} findingId="format_mix" need={{ need: data.findings[0]?.action.need || FX_SHORTLIST.need, formats: ['reel'] }}
          prefill={review === 'shortlist_sent' ? { state: 'sent', creators: FX_SHORTLIST.creators }
            : review === 'shortlist_empty' ? { state: 'empty', creators: [] }
              : { state: 'ready', creators: FX_SHORTLIST.creators, reason: FX_SHORTLIST.reason }} />
      )}
    </section>
  )
}
