'use client'

import { fmtFollowers } from '@/components/ss/depth/charts'
/**
 * /mentions/[id]: one mention in full. The post, its numbers, the comments with their mood, the
 * creator, reuse rights, and the two next steps: ask to reuse, and invite to a paid campaign.
 */
import * as React from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, ExternalLink, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { mentionsApi, mentionHref, RIGHTS_LABEL, type MentionDetail, type Rights } from '@/services/ssMentions'
import { creatorHref } from '@/services/ssMatch'
import { dirham, selectionApi, useTray, TRAY_KEY } from '@/services/ssSelection'
import { ActionButton, Segmented, ssToast } from '../../mf'
import { Block, Crumbs } from '../../depth/kit'
import { SplitBar, fmtNum } from '../../depth/charts'
import { Avatar, ErrorState, TypeBadge, useReadOnly } from '../../ui'

const TYPE = { reel: 'Reel', post: 'Post', carousel: 'Carousel', story: 'Story' } as const
const TONE = { pos: 'bg-[#12924a]', neu: 'bg-[#c4c6ca]', neg: 'bg-[#d4483b]' } as const

export function MentionDeep({ id }: { id: string }) {
  const q = useQuery({ queryKey: ['ss', 'v2', 'mention', id], queryFn: () => mentionsApi.detail(id) })
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const d = q.data
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Crumbs items={[{ label: 'Free mentions', href: '/mentions' }, { label: d ? `@${d.mention.username}, ${new Date(d.mention.posted_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : 'Mention' }]} />
        {d && (
          <span className="flex gap-1.5">
            {d.prev && <Link href={mentionHref(d.prev)} className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--line)] pl-2 pr-3 text-[13px] font-semibold"><ChevronLeft className="size-4" />Older</Link>}
            {d.next && <Link href={mentionHref(d.next)} className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--line)] pl-3 pr-2 text-[13px] font-semibold">Newer<ChevronRight className="size-4" /></Link>}
          </span>
        )}
      </div>
      {!d ? <Skeleton className="h-[640px] rounded-[32px]" /> : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <Media d={d} />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
            <Numbers d={d} />
            <Next d={d} />
            <Comments d={d} />
          </div>
        </div>
      )}
    </div>
  )
}

function Media({ d }: { d: MentionDetail }) {
  const m = d.mention
  return (
    <section className="card grid gap-4 p-4 lg:sticky lg:top-6">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-[var(--stage)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {m.media && <img src={m.media} alt="" className="absolute inset-0 size-full object-cover" />}
        <span className="absolute left-3 top-3"><TypeBadge type={TYPE[m.type]} /></span>
      </div>
      <p className="text-[14px] leading-relaxed">{m.caption}</p>
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--mute)]">
        <span>{new Date(m.posted_at).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
        <a href={m.url && m.url !== '#' ? m.url : `https://www.instagram.com/p/${m.shortcode}/`} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 font-semibold text-[var(--ink)]">Open on Instagram<ExternalLink className="size-3.5" /></a>
      </div>
    </section>
  )
}

function Numbers({ d }: { d: MentionDetail }) {
  const m = d.mention
  const cells = [
    [m.views != null ? fmtNum(m.views) : fmtNum(d.metrics.likes), m.views != null ? 'views' : 'likes'],
    [fmtNum(d.metrics.comments), 'comments'],
    [d.metrics.er_pct != null ? `${(+d.metrics.er_pct).toFixed(1)}%` : 'Not yet', 'engagement'],
    [m.est_value_label ? dirham(m.est_value_label) : 'Not priced', 'would have cost you'],
  ]
  return (
    <section className="stage grid gap-4 p-5 sm:p-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cells.map(([v, l], i) => (
          <div key={l} className={cn('rounded-[20px] p-4', i === 3 ? 'bg-[var(--lime)] text-[#111]' : 'bg-[var(--bg)]')}>
            <b className="disp block text-[26px] leading-none tabular-nums">{v}</b><span className="text-[12px] font-semibold opacity-70">{l}</span>
          </div>
        ))}
      </div>
      {d.why && <p className="rounded-2xl bg-[var(--bg)] p-4 text-[14px]"><b>Why it landed. </b>{d.why}</p>}
      <p className="text-[12px] text-[var(--mute)]">{d.metrics_over_time ? '' : 'One reading so far; we read it again each week, so its growth shows here next time.'}</p>
    </section>
  )
}

function Next({ d }: { d: MentionDetail }) {
  const qc = useQueryClient()
  const tray = useTray()
  const readOnly = useReadOnly()
  const [rights, setRights] = React.useState<Rights>(d.rights)
  const c = d.creator
  const inTray = !!c?.profile_id && !!tray.data?.items.some((x) => x.profile_id === c.profile_id)
  const setR = async (to: Rights) => {
    const was = rights; setRights(to)
    try { await mentionsApi.setRights(d.mention.id, to); qc.invalidateQueries({ queryKey: ['ss', 'v2', 'mentions'] }); ssToast(to === 'asked' ? `Marked as asked. Message @${d.mention.username} on Instagram for a yes.` : to === 'approved' ? 'Approved to reuse, with credit' : 'Reuse set to not asked') }
    catch { setRights(was); ssToast('Could not change it') }
  }
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {c && (
        <section className="card grid content-start gap-4 p-5">
          <Link href={`${creatorHref(c.username)}?from=mentions`} className="flex items-center gap-3">
            <Avatar src={c.avatar} name={c.username} size={52} />
            <span className="min-w-0"><b className="block truncate text-[16px]">@{c.username}</b><span className="text-[12px] text-[var(--mute)]">{fmtFollowers(c.followers, ', ')}{c.mentions} mention{c.mentions === 1 ? '' : 's'} of you</span></span>
          </Link>
          <p className="text-[13px] text-[var(--mute)]">{c.in_our_db ? 'Bookable through Following. Invite them to a paid campaign: select and get their price, free.' : 'Not in our database yet. Ask us and we will price them anyway.'}</p>
          {!readOnly && c.profile_id && (inTray ? <span className="text-[13px] font-semibold">In your selection. Get pricing from the bar below.</span>
            : <ActionButton label="Invite to a paid campaign" busyLabel="Adding" doneLabel="Added" tone="lime" resetAfter={1}
              onAction={async () => { qc.setQueryData(TRAY_KEY, await selectionApi.add([c.profile_id!], 'mention')); ssToast(`@${c.username} is in your selection`) }} />)}
        </section>
      )}
      <section className="card grid content-start gap-4 p-5">
        <b className="text-[16px]">Reuse this post</b>
        <p className="text-[13px] text-[var(--mute)]">Repost it on your page or run it as an ad, with the creator&rsquo;s yes. Track where you are here.</p>
        {readOnly ? <span className="chip">{RIGHTS_LABEL[rights]}</span>
          : <div className="max-w-full overflow-x-auto"><Segmented options={Object.values(RIGHTS_LABEL)} value={RIGHTS_LABEL[rights]} onChange={(v: string) => setR((Object.keys(RIGHTS_LABEL) as Rights[]).find((k) => RIGHTS_LABEL[k] === v)!)} /></div>}
        {rights === 'not_asked' && !readOnly && <ActionButton label="Ask to reuse" busyLabel="Saving" doneLabel="Marked as asked" resetAfter={2} onAction={() => setR('asked')} />}
      </section>
    </div>
  )
}

function Comments({ d }: { d: MentionDetail }) {
  const [f, setF] = React.useState('All')
  const map = { All: null, Positive: 'pos', Neutral: 'neu', Negative: 'neg' } as const
  const list = d.comments.filter((c) => !map[f as keyof typeof map] || c.sentiment === map[f as keyof typeof map])
  if (!d.comments.length) return <Block title="Comments"><p className="text-[14px] text-[var(--mute)]">{d.mention.type === 'story' ? 'Stories have no public comments.' : 'Comments are read weekly; these show after the next read.'}</p></Block>
  return (
    <Block title="What people said" line="The comments we read on this post, with their mood" right={<Segmented options={Object.keys(map)} value={f} onChange={setF} />}>
      {d.comment_split && <SplitBar parts={[{ label: 'Positive', value: d.comment_split.pos, color: '#12924a' }, { label: 'Neutral', value: d.comment_split.neu, color: '#c4c6ca' }, { label: 'Negative', value: d.comment_split.neg, color: '#d4483b' }]} />}
      <ul className="grid gap-2 sm:grid-cols-2">
        {list.map((c, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-[var(--stage)] p-3 animate-in fade-in fill-mode-both" style={{ animationDelay: `${i * 40}ms` }}>
            <MessageCircle className="mt-0.5 size-4 shrink-0 text-[var(--mute)]" />
            <span className="min-w-0 flex-1"><b className="block text-[12px]">{c.username ? `@${c.username}` : 'Someone'}</b><span className="text-[14px]">{c.text}</span></span>
            {c.sentiment && <span className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', TONE[c.sentiment])} title={c.sentiment} />}
          </li>
        ))}
      </ul>
    </Block>
  )
}
