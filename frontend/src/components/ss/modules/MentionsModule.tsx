'use client'

import { useReviewState } from '../review/registry'
import { MentionsReview } from '../report/ModuleStates'
import { fmtFollowers } from '@/components/ss/depth/charts'
/** /mentions: Free mentions. Creators who posted about the brand without being paid. */
import * as React from 'react'
import { MentionsDepth } from './mentions/MentionsDepth'
import { useQuery } from '@tanstack/react-query'
import { ssApi, compactNum, dirhams, type Mention } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { ActionButton, DarkroomCard, Segmented, ssToast } from '../mf'
import { Avatar, EmptyState, ErrorState, Icon, ModuleGate, SectionTitle, TypeBadge, UpsellCard, handleSsError, Write } from '../ui'

export function MentionsModule() {
  const review = useReviewState('mentions')
  if (review) return <MentionsReview state={review} />
  return <ModuleGate moduleKey="mentions">{() => <MentionsDepth />}</ModuleGate>
}

const FILTERS = ['All', 'Reels', 'Posts', 'Stories'] as const
const typeOf = (t: Mention['type']) => (t === 'reel' ? 'Reel' : t === 'story' ? 'Story' : 'Post') as 'Reel' | 'Story' | 'Post'

/** v1 body, kept until v2 is live everywhere. */
export function MentionsBodyV1() {
  const q = useQuery({ queryKey: ['ss', 'mentions'], queryFn: ssApi.mentions.list })
  const [filter, setFilter] = React.useState<string>('All')
  const [picked, setPicked] = React.useState<Set<string>>(new Set())
  const [local, setLocal] = React.useState<Record<string, Mention['status']>>({})

  if (q.isLoading) return <div className="grid gap-4"><div className="grid gap-3 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-[22px]" />)}</div><Skeleton className="h-96 rounded-[32px]" /></div>
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const data = q.data!

  if (!data.items.length) {
    return (
      <EmptyState icon="heart" title="No mentions yet" line={`We check every week for posts that tag you.${data.last_pulled_at ? ` Last checked ${new Date(data.last_pulled_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.` : ''} The first ones show here.`} />
    )
  }

  const items = data.items.filter((m) => filter === 'All' || `${typeOf(m.type)}s` === filter)
  const status = (m: Mention) => local[m.id] || m.status
  const images = data.items.map((m) => m.media_url).filter(Boolean).slice(0, 6) as string[]
  const s = data.summary
  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })

  return (
    <div className="grid gap-8">
      <section className="stage grid items-center gap-6 overflow-hidden p-4 sm:p-8 lg:grid-cols-2">
        <div className="grid justify-items-center gap-3">
          {images.length > 0 ? <DarkroomCard images={images} /> : null}
          <span className="text-[13px] text-[var(--mute)]">Their real posts, as they appeared</span>
        </div>
        <div className="grid w-full max-w-[480px] gap-3 justify-self-center">
          <Big lime value={String(s.count_month)} label={`creators posted about you${s.month_label ? ` in ${s.month_label}` : ' this month'}`} small="nobody paid them" />
          <Big value={s.stories_saved == null ? '–' : String(s.stories_saved)} label="stories saved before they vanished"
            small={s.stories_saved == null ? 'After Instagram approval: stories need your account connected through Meta' : 'stories disappear after 24 hours'} />
          <Big value={dirhams(s.value_cents, { compact: true })} label="what these posts would have cost you" small="each creator's normal rate, added up" />
          <div className="flex items-center gap-3">
            <div className="flex">{data.items.slice(0, 6).map((m, i) => <Avatar key={m.id} src={m.avatar} name={m.username} size={42} className={cn('border-[3px] border-[var(--stage)]', i > 0 && '-ml-2.5')} />)}</div>
            {data.items.length > 6 && <small className="text-[13px] font-semibold text-[var(--mute)]">+{data.items.length - 6} more</small>}
          </div>
        </div>
      </section>

      <section>
        <SectionTitle title="Every mention" sub={`${data.items.length} posts. Tick creators to invite them to a paid campaign.`}
          right={<Segmented options={[...FILTERS]} value={filter} onChange={setFilter} />} />
        {picked.size > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-3 rounded-[20px] bg-[var(--lime2)] p-4">
            <span className="text-[15px] font-semibold">{picked.size} selected</span>
            <Write><ActionButton label={`Invite ${picked.size} to a campaign`} busyLabel="Sending" doneLabel="Sent to our team" icon="send" resetAfter={2}
              onAction={async () => {
                const ids = [...picked]
                try { await ssApi.mentions.invite(ids) } catch (e) { handleSsError(e) }
                setLocal((l) => ({ ...l, ...Object.fromEntries(ids.map((i) => [i, 'invited' as const])) }))
                setPicked(new Set())
                ssToast('Invite request sent. Our team arranges it.')
              }} /></Write>
          </div>
        )}
        {items.length === 0 ? <p className="rounded-[20px] bg-[var(--stage)] p-6 text-[15px] text-[var(--mute)]">No {filter.toLowerCase()} this month.</p> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((m) => (
              <article key={m.id} className={cn('card grid gap-3 p-4', picked.has(m.id) && 'ring-2 ring-[var(--ink)]')}>
                <div className="flex items-center gap-3">
                  <Write><input type="checkbox" aria-label={`Select @${m.username}`} checked={picked.has(m.id)} onChange={() => toggle(m.id)}
                    className="size-4 accent-[var(--ink)]" disabled={status(m) === 'invited'} /></Write>
                  <Avatar src={m.avatar} name={m.username} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-semibold">@{m.username}</div>
                    <div className="text-[13px] text-[var(--mute)]">{fmtFollowers(m.followers, ' · ')}{new Date(m.posted_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>
                  </div>
                  <TypeBadge type={typeOf(m.type)} />
                </div>
                {m.media_url && (
                  <a href={m.shortcode ? `https://www.instagram.com/p/${m.shortcode}/` : undefined} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-[16px] bg-[var(--stage)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.media_url} alt="" className="aspect-[4/5] w-full object-cover" loading="lazy" />
                  </a>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] text-[var(--mute)]">Worth about <b className="text-[var(--ink)]">{dirhams(m.est_value_cents, { compact: true })}</b></span>
                  {status(m) === 'new' ? (
                    <Write><ActionButton label="Ask to reuse" busyLabel="Asking" doneLabel="Request sent" icon="send" resetAfter={0} size={38}
                      onAction={async () => {
                        try { await ssApi.mentions.reuse(m.id) } catch (e) { handleSsError(e) }
                        setLocal((l) => ({ ...l, [m.id]: 'asked' }))
                      }} /></Write>
                  ) : (
                    <span className="chip">{status(m) === 'asked' ? 'Reuse asked' : 'Invited'}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <UpsellCard moment="mentions" eyebrow="Free mentions" icon="heart"
          title={`${s.creators ?? s.count_month} creators already love you. Pay them to post again?`}
          line="We handle the deals and the content." cta="Invite them" doneLabel="Invites sent"
          payload={{ mention_ids: data.items.map((m) => m.id) }} />
        <div className="card grid content-start gap-3 p-6">
          <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[var(--mute)]"><Icon name="refresh" className="!size-[18px]" />How this works</span>
          <p className="text-[15px]">We check Instagram every week for posts that tag you, and link creators we already know. Values use each creator's normal rate.</p>
          {data.last_pulled_at && <p className="text-[13px] text-[var(--mute)]">Last checked {new Date(data.last_pulled_at).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>}
        </div>
      </section>
    </div>
  )
}

function Big({ value, label, small, lime }: { value: string; label: string; small: string; lime?: boolean }) {
  return (
    <div className={cn('grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-0.5 rounded-[22px] px-5 py-4', lime ? 'bg-[var(--lime)]' : 'bg-[var(--bg)]')}>
      <b className="disp row-span-2 min-w-[84px] text-[40px] font-extrabold leading-none tracking-[-0.03em]">{value}</b>
      <span className="text-[15px] font-semibold">{label}</span>
      <small className={cn('text-[13px]', lime ? 'text-[var(--ink2)]' : 'text-[var(--mute)]')}>{small}</small>
    </div>
  )
}
