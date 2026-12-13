'use client'

import { fmtPct } from '@/components/ss/depth/charts'
/**
 * /briefs/[id]: one brief in full. Where it is (stage track), how complete it is, the eight
 * sections with AI fill each, your quote with Hold to accept, versions, comments
 * and the timeline.
 */
import * as React from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ChevronLeft, ChevronRight, History, Pencil, Sparkles, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ss/mf/Panel'
import { briefsApi, briefHref, STAGES, STAGE_LABEL, STAGE_LINE, type BriefDeepT, type Section, type SectionKey } from '@/services/ssBriefs'
import { followJob } from '@/services/ssDepth'
import { creatorHref } from '@/services/ssMatch'
import { dirham } from '@/services/ssSelection'
import { HoldToConfirm, ssToast } from '../../mf'
import { Block, Crumbs } from '../../depth/kit'
import { Avatar, ErrorState, ssFont, useReadOnly } from '../../ui'

const KEY = (id: string) => ['ss', 'v2', 'brief', id]
const day = (s?: string | null) => (s ? new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: new Date(s).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined }) : '')
const FMT: Record<string, [string, string]> = { reel: ['Reel', 'Reels'], story: ['Story', 'Stories'], post: ['Post', 'Posts'], carousel: ['Carousel', 'Carousels'], live: ['Live', 'Lives'], video: ['Video', 'Videos'], short: ['Short', 'Shorts'], spotlight: ['Spotlight', 'Spotlights'] }
const lines = (s?: string | null) => (s || '').split('\n').map((x) => x.trim()).filter(Boolean)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ')

export function BriefDeep({ id }: { id: string }) {
  const q = useQuery({ queryKey: KEY(id), queryFn: () => briefsApi.get(id) })
  if (q.isError) return <ErrorState title="This brief did not load" error={q.error} onRetry={() => q.refetch()} />
  const d = q.data
  /* A draft is edited in the multi-step brief form, the same one as the brief link. */
  React.useEffect(() => {
    if (d?.brief.stage === 'draft' && d.brief.token) window.location.replace(`/my-briefs/${encodeURIComponent(d.brief.token)}`)
  }, [d?.brief.stage, d?.brief.token])
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Crumbs items={[{ label: 'Briefs', href: '/briefs' }, { label: d?.brief.title || 'Brief' }]} />
        {d && (
          <span className="flex gap-1.5">
            {d.nav.prev && <Link href={briefHref(d.nav.prev)} className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--line)] pl-2 pr-3 text-[13px] font-semibold"><ChevronLeft className="size-4" />Newer</Link>}
            {d.nav.next && <Link href={briefHref(d.nav.next)} className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--line)] pl-3 pr-2 text-[13px] font-semibold">Older<ChevronRight className="size-4" /></Link>}
          </span>
        )}
      </div>
      {!d ? <Skeleton className="h-[720px] rounded-[32px]" /> : (
        <>
          <Header d={d} />
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
              {d.quote && <Quote d={d} />}
              <Sections d={d} />
            </div>
            <aside className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2 xl:grid-cols-1">
              <Comments d={d} />
              <Timeline d={d} />
            </aside>
          </div>
        </>
      )}
    </div>
  )
}

function Header({ d }: { d: BriefDeepT }) {
  const b = d.brief
  const at = STAGES.indexOf(b.stage)
  const readOnly = useReadOnly()
  const [vOpen, setVOpen] = React.useState(false)
  return (
    <section className="stage grid gap-5 p-5 sm:p-7">
      <div className="flex flex-wrap items-start gap-4">
        <div className="grid min-w-0 flex-1 basis-[260px] gap-1.5">
          <span className="w-fit rounded-full bg-[var(--ink)] px-3 py-1 text-[12px] font-bold text-[var(--bg)]">{STAGE_LABEL[b.stage]}</span>
          <h1 className="disp text-[28px] font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-[38px]">{b.title}</h1>
          <p className="text-[14px] text-[var(--mute)]">{STAGE_LINE[b.stage]}. Started {day(b.created_at)}{b.submitted_at ? `, sent ${day(b.submitted_at)}` : ''}.</p>
        </div>
        <div className="grid w-full gap-2 sm:w-[260px]">
          <span className="flex items-baseline justify-between"><span className="text-[13px] font-semibold">Complete</span><b className="disp text-[26px] tabular-nums">{fmtPct(d.completeness_pct)}</b></span>
          <span className="h-2.5 overflow-hidden rounded-full bg-[var(--bg)]"><span className="block h-full rounded-full bg-[var(--lime)] transition-[width] duration-700" style={{ width: `${d.completeness_pct}%` }} /></span>
          <span className="flex flex-wrap gap-2 pt-1">
            {b.stage === 'draft' && !readOnly && <Link href={`/briefs?id=${encodeURIComponent(b.id)}`} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)]"><Pencil className="size-4" />Edit and send</Link>}
            {d.versions_count > 0 && <button type="button" onClick={() => setVOpen(true)} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[13px] font-semibold"><History className="size-4" />{d.versions_count} version{d.versions_count === 1 ? '' : 's'}</button>}
          </span>
        </div>
      </div>
      <ol className="grid grid-cols-3 gap-1.5 sm:grid-cols-6" aria-label="Where this brief is">
        {STAGES.map((s, i) => (
          <li key={s} className={cn('grid gap-0.5 rounded-2xl px-3 py-2.5', i === at ? 'bg-[var(--lime)] text-[#111]' : i < at ? 'bg-[var(--bg)]' : 'bg-[var(--bg)] opacity-55')}>
            <span className="flex items-center gap-1 text-[11px] font-bold">{i < at ? <Check className="size-3.5" /> : <span className="tabular-nums">{i + 1}</span>}</span>
            <b className="text-[13px] leading-tight">{STAGE_LABEL[s]}</b>
          </li>
        ))}
      </ol>
      {b.creators.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-[var(--mute)]">Creators in it</span>
          {b.creators.map((c) => <Link key={c.profile_id} href={`${creatorHref(c.username)}?from=briefs`} className="chip bg-[var(--bg)]"><Avatar src={c.avatar_url} name={c.username} size={22} />@{c.username}</Link>)}
        </div>
      )}
      <Versions id={b.id} open={vOpen} onClose={() => setVOpen(false)} />
    </section>
  )
}

function Quote({ d }: { d: BriefDeepT }) {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const quote = d.quote!
  const by: Record<string, typeof quote.rows> = {}
  quote.rows.forEach((r) => { (by[r.username] ||= []).push(r) })
  return (
    <Block title="Your quote" line="Prices include creator fees and our management. Dates and availability confirmed when you accept.">
      <ul className="grid gap-2">
        {Object.entries(by).map(([u, rows], i) => (
          <li key={u} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--stage)] p-3 animate-in fade-in slide-in-from-bottom-1 fill-mode-both" style={{ animationDelay: `${i * 60}ms` }}>
            <Link href={`${creatorHref(u)}?from=briefs`} className="flex min-w-0 flex-1 basis-[180px] items-center gap-3"><Avatar src={rows[0].avatar} name={u} size={40} /><b className="truncate text-[14px]">@{u}</b></Link>
            <span className="flex flex-wrap gap-1.5">{rows.map((r) => <span key={r.deliverable} className="chip bg-[var(--bg)] !h-7 text-[12px]">{r.qty} {(FMT[r.deliverable] || [cap(r.deliverable), cap(r.deliverable) + 's'])[r.qty === 1 ? 0 : 1]}, {dirham(r.unit_label)} each</span>)}</span>
            <b className="ml-auto text-[15px] tabular-nums">{dirham(Math.round(rows.reduce((a, r) => a + r.total_cents, 0) / 100).toLocaleString('en-US'))}</b>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-[var(--ink)] p-4 text-[var(--bg)]">
        <span className="grid"><span className="text-[12px] font-semibold opacity-70">Total</span><b className="disp text-[28px] leading-none tabular-nums">{dirham(quote.total_label)}</b></span>
        <span className="ml-auto">
          {d.brief.stage === 'quote_ready' && !readOnly ? (
            <HoldToConfirm label={`Hold to accept ${dirham(quote.total_label)}`} doneLabel="Accepted" undoSeconds={0}
              onConfirm={() => { briefsApi.accept(d.brief.id).then((n) => { qc.setQueryData(KEY(d.brief.id), n); qc.invalidateQueries({ queryKey: ['ss', 'v2', 'briefs'] }); ssToast('Accepted. Our team is booking your creators.') }).catch(() => ssToast('Could not accept. Try again.')) }} />
          ) : <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lime)] px-3 py-1.5 text-[13px] font-bold text-[#111]"><Check className="size-4" />{d.brief.stage === 'quote_ready' ? 'Waiting for the owner' : 'Accepted'}</span>}
        </span>
      </div>
    </Block>
  )
}

function Sections({ d }: { d: BriefDeepT }) {
  const done = d.sections.filter((s) => s.complete).length
  return (
    <Block title="The brief" line={`${done} of ${d.sections.length} sections complete${d.brief.stage === 'draft' ? '. Fill any gap with AI, free, or edit it yourself.' : ''}`}>
      <div className="grid gap-3 md:grid-cols-2">{d.sections.map((s, i) => <SectionCard key={s.key} s={s} d={d} i={i} />)}</div>
    </Block>
  )
}

function SectionCard({ s, d, i }: { s: Section; d: BriefDeepT; i: number }) {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const [busy, setBusy] = React.useState(false)
  const canFill = d.brief.stage === 'draft' && !readOnly
  const fill = async () => {
    setBusy(true)
    try {
      const { job_id } = await briefsApi.fill(d.brief.id, s.key as SectionKey)
      const j = await followJob<Section, { section: Section }>(job_id, () => { /* polling */ })
      if (j.status !== 'done') throw new Error(j.error || 'failed')
      await qc.invalidateQueries({ queryKey: KEY(d.brief.id) })
      ssToast(`${s.label} filled. Check it reads right.`)
    } catch { ssToast('We could not fill that section just now') }
    setBusy(false)
  }
  return (
    <article className={cn('grid content-start gap-2.5 rounded-[22px] border p-4 animate-in fade-in slide-in-from-bottom-1 fill-mode-both', s.complete ? 'border-[var(--line)] bg-[var(--bg)]' : 'border-dashed border-[var(--line)] bg-[var(--stage)]')} style={{ animationDelay: `${i * 40}ms` }}>
      <header className="flex items-center gap-2">
        <span className={cn('grid size-6 place-items-center rounded-full', s.complete ? 'bg-[var(--lime)] text-[#111]' : 'bg-[var(--bg)] text-[var(--mute)]')}>{s.complete ? <Check className="size-3.5" /> : <span className="text-[11px] font-bold">{i + 1}</span>}</span>
        <b className="text-[15px]">{s.label}</b>
        {canFill && (
          <button type="button" disabled={busy} onClick={fill} className={cn('ml-auto inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold', s.complete ? 'text-[var(--mute)] hover:text-[var(--ink)]' : 'bg-[var(--ink)] text-[var(--bg)]', busy && 'animate-pulse')}>
            <Sparkles className="size-3.5" />{busy ? 'Filling' : s.complete ? 'Rewrite with AI' : 'Fill with AI'}
          </button>
        )}
      </header>
      {busy ? <div className="grid gap-1.5"><Skeleton className="h-4 w-3/4 rounded" /><Skeleton className="h-4 w-1/2 rounded" /></div> : <SectionSummary s={s} />}
    </article>
  )
}

const Chips = ({ xs }: { xs?: (string | null | undefined)[] | null }) => (xs && xs.filter(Boolean).length ? <span className="flex flex-wrap gap-1.5">{xs.filter(Boolean).map((x) => <span key={x!} className="chip !h-7 bg-[var(--stage)] text-[12px]">{x}</span>)}</span> : null)
const Line = ({ k, v }: { k: string; v?: React.ReactNode }) => (v ? <p className="text-[13px] leading-snug"><span className="text-[var(--mute)]">{k} </span>{v}</p> : null)
const List = ({ xs, tone }: { xs: string[]; tone?: 'do' | 'dont' }) => (xs.length ? <ul className="grid gap-1">{xs.map((x) => <li key={x} className="flex gap-2 text-[13px] leading-snug">{tone === 'dont' ? <X className="mt-0.5 size-3.5 shrink-0 text-[#d4483b]" /> : <Check className="mt-0.5 size-3.5 shrink-0 text-[#12924a]" />}{x}</li>)}</ul> : null)

/** What a section says, in plain words. Used on the deep dive and while drafting. */
export function SectionSummary({ s }: { s: Section }) {
  const x = s.data || {}
  const empty = <p className="text-[13px] text-[var(--mute)]">Not filled yet</p>
  switch (s.key) {
    case 'objective': { const c = x.campaign || {}; if (!c.name && !c.objectives) return empty
      return <div className="grid gap-2"><Line k="Campaign" v={c.name} /><Line k="Product" v={c.product} /><Chips xs={(c.objectives || []).map(cap)} /><List xs={lines(c.key_messages)} /></div> }
    case 'audience': { const a = x.audience || {}; if (!a.markets && !a.age_ranges && !a.notes) return empty
      return <div className="grid gap-2"><Line k="Where" v={[...(a.markets || []), a.cities].filter(Boolean).join(', ')} /><Chips xs={[...(a.age_ranges || []).map((r: string) => r.replace('-', ' to ')), ...(a.genders || []).map(cap), ...(a.languages || [])]} /><Line k="" v={a.notes} /></div> }
    case 'deliverables': { const cnt: Record<string, number> = x.counts || {}; if (!Object.keys(cnt).length) return empty
      return <div className="grid gap-2"><Chips xs={Object.entries(cnt).map(([f, n]) => `${n} ${(FMT[f] || [cap(f), cap(f) + 's'])[n === 1 ? 0 : 1]}`)} /><Line k="Per creator, on" v={(x.platforms || []).map(cap).join(', ')} /></div> }
    case 'creators': { const c = x.creators || {}; if (!c.tiers && !c.liked_handles && !c.count) return empty
      return <div className="grid gap-2"><Line k="How many" v={c.count ? `${c.count} creators` : null} /><Chips xs={[...(c.tiers || []).map(cap), ...(c.categories || [])]} /><Line k="You like" v={(c.liked_handles || []).join(', ')} /></div> }
    case 'timeline': { const t = x.timeline || {}; if (!t.live_from && !t.key_dates) return empty
      return <div className="grid gap-2"><Line k="Live" v={t.live_from ? `${day(t.live_from)}${t.live_to ? ` to ${day(t.live_to)}` : ''}${t.dates_firm ? ', firm' : ''}` : t.key_dates} /><Line k="Quote by" v={day(t.proposal_by)} /></div> }
    case 'budget': { const c = x.compensation || {}; if (!c.budget_aed && !c.mode && !c.budget_notes) return empty
      return <div className="grid gap-2"><Line k="Band" v={x.band ? String(x.band).replace(/(\d[\d,]*)/g, '⃃$1') : c.budget_notes} /><Chips xs={[c.mode && cap(c.mode), c.budget_kind && `Per ${c.budget_kind}`]} /></div> }
    case 'dos_donts': { const c = x.content || {}; if (!c.dos && !c.donts) return empty
      return <div className="grid gap-2"><List xs={lines(c.dos)} tone="do" /><List xs={lines(c.donts)} tone="dont" /><Chips xs={[...(c.tones || []), ...(c.styles || [])]} /></div> }
    case 'assets': { const c = x.content || {}; const t = x.tagging || {}; if (!c.references && !c.guidelines_link && !t.hashtags) return empty
      return <div className="grid gap-2"><Chips xs={[...(t.accounts || []), ...(t.hashtags || [])]} /><Line k="References" v={(c.references || []).join(', ')} />{t.collab_post && <Line k="" v="Collab post with your account" />}</div> }
    default: return empty
  }
}

function Comments({ d }: { d: BriefDeepT }) {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const [text, setText] = React.useState('')
  const [items, setItems] = React.useState(d.comments)
  React.useEffect(() => setItems(d.comments), [d.comments])
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); const t = text.trim(); if (!t) return
    setText(''); setItems((x) => [...x, { id: 'tmp', author: 'you', text: t, at: new Date().toISOString() }])
    try { const r = await briefsApi.comment(d.brief.id, t); setItems(r.items); qc.setQueryData(KEY(d.brief.id), { ...d, comments: r.items }) }
    catch { setItems(d.comments); setText(t); ssToast('Could not post it') }
  }
  return (
    <Block title="Comments" line="Your team and ours, on this brief">
      <ul className="grid gap-2">
        {items.map((c) => (
          <li key={c.id} className={cn('grid gap-0.5 rounded-2xl p-3', c.author === 'Following team' ? 'bg-[var(--lime)]/30' : 'bg-[var(--stage)]')}>
            <span className="flex items-baseline justify-between gap-2"><b className="truncate text-[12px]">{c.author}</b><span className="shrink-0 text-[11px] text-[var(--mute)]">{day(c.at)}</span></span>
            <span className="text-[14px]">{c.text}</span>
          </li>
        ))}
        {!items.length && <li className="text-[13px] text-[var(--mute)]">No comments yet. Ask us anything about this brief.</li>}
      </ul>
      {!readOnly && (
        <form onSubmit={send} className="mt-3 flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment" className="h-11 min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[14px] outline-none focus:border-[var(--ink)]" />
          <button type="submit" disabled={!text.trim()} className="h-11 rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)] disabled:opacity-40">Post</button>
        </form>
      )}
    </Block>
  )
}

function Timeline({ d }: { d: BriefDeepT }) {
  return (
    <Block title="What happened">
      <ol className="relative grid gap-3 pl-5 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-[var(--line)]">
        {d.timeline.map((t, i) => (
          <li key={i} className="relative grid">
            <span className={cn('absolute -left-5 top-1 size-[11px] rounded-full border-2 border-[var(--bg)]', i === d.timeline.length - 1 ? 'bg-[var(--lime)] ring-1 ring-[var(--ink)]' : 'bg-[var(--ink)]')} />
            <b className="text-[13px]">{t.event}</b><span className="text-[12px] text-[var(--mute)]">{day(t.at)}</span>
          </li>
        ))}
      </ol>
    </Block>
  )
}

function Versions({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  const list = useQuery({ queryKey: ['ss', 'v2', 'brief', id, 'versions'], queryFn: () => briefsApi.versions(id), enabled: open })
  const [n, setN] = React.useState<number | null>(null)
  const one = useQuery({ queryKey: ['ss', 'v2', 'brief', id, 'version', n], queryFn: () => briefsApi.version(id, n!), enabled: open && n != null })
  React.useEffect(() => { if (list.data?.items.length && n == null) setN(list.data.items[0].n) }, [list.data, n])
  return (
    <Sheet open={open} onOpenChange={(o: boolean) => { if (!o) onClose() }}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-[560px] [&>button]:hidden">
        <div className={cn('ss h-full overflow-y-auto bg-[var(--bg)]', ssFont.variable)}>
          <div className="grid gap-5 p-5 sm:p-7">
            <header className="flex items-start justify-between gap-3">
              <div><SheetTitle className="disp text-[24px] font-extrabold">Versions</SheetTitle><SheetDescription className="text-[13px] text-[var(--mute)]">Every save is kept. Read any one as it was.</SheetDescription></div>
              <button type="button" aria-label="Close" onClick={onClose} className="grid size-9 place-items-center rounded-full bg-[var(--stage)]"><X className="size-4" /></button>
            </header>
            {!list.data ? <Skeleton className="h-24 rounded-2xl" /> : (
              <div className="flex flex-wrap gap-2">
                {list.data.items.map((v) => (
                  <button key={v.n} type="button" onClick={() => setN(v.n)} className={cn('grid rounded-2xl border px-3 py-2 text-left', n === v.n ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)]')}>
                    <b className="text-[13px]">Version {v.n}, {fmtPct(v.completeness_pct)}</b><span className="text-[11px] opacity-70">{v.note || v.who || 'Saved'}, {day(v.at)}</span>
                  </button>
                ))}
              </div>
            )}
            {n != null && (!one.data ? <Skeleton className="h-[320px] rounded-2xl" /> : (
              <div className="grid gap-2">{one.data.sections.map((s) => (
                <div key={s.key} className="grid gap-1.5 rounded-2xl bg-[var(--stage)] p-3"><b className="text-[13px]">{s.label}</b><SectionSummary s={s} /></div>
              ))}</div>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
