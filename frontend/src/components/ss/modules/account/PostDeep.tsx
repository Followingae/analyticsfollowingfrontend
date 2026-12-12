'use client'

import { fmtPct } from '@/components/ss/depth/charts'
/** /intelligence/post/[shortcode]: one post in full (DEPTH_SPEC, deep dives). */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { depthApi } from '@/services/ssDepth'
import { ActionButton } from '../../mf'
import { ErrorState, Icon, TypeBadge } from '../../ui'
import { SplitBar, fmtDay, fmtNum, usePalette } from '../../depth/charts'
import { Block, Crumbs, ExportMenu, PostThumb } from '../../depth/kit'
import { postHref } from './AccountDepth'

const TYPE_LABEL = { reel: 'Reel', carousel: 'Carousel', post: 'Post' } as const

export function PostDeep({ shortcode }: { shortcode: string }) {
  const router = useRouter()
  const p = usePalette()
  const q = useQuery({ queryKey: ['ss', 'v2', 'account', 'post', shortcode], queryFn: () => depthApi.account.post(shortcode) })
  React.useEffect(() => {
    const d = q.data
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowLeft' && d?.prev) router.push(postHref(d.prev))
      if (e.key === 'ArrowRight' && d?.next) router.push(postHref(d.next))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [q.data, router])

  const crumbs = [{ label: 'Account Intelligence', href: '/intelligence' }, { label: 'Content', href: '/intelligence?tab=content' }, { label: 'Post' }]
  if (q.isLoading) return <><Crumbs items={crumbs} /><Skeleton className="h-[560px] rounded-[32px]" /></>
  if (q.isError || !q.data) return <><Crumbs items={crumbs} /><ErrorState error={q.error} onRetry={() => q.refetch()} /></>
  const d = q.data; const post = d.post
  const stats: [string, string, number | null][] = [
    ['Engagement', `${fmtPct(post.er_pct)}`, d.vs_avg.er_pct], ['Likes', fmtNum(post.likes), d.vs_avg.likes],
    ['Comments', fmtNum(post.comments), null], ['Views', fmtNum(post.views), d.vs_avg.views],
  ]
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Crumbs items={crumbs} />
        <div className="flex items-center gap-2">
          <NavBtn href={d.prev ? postHref(d.prev) : null} label="Newer" icon="left" />
          <NavBtn href={d.next ? postHref(d.next) : null} label="Older" icon="right" />
          <ExportMenu filename={`post-${shortcode}`} items={['PDF']} />
        </div>
      </div>

      <section className="stage grid gap-6 p-4 sm:p-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] bg-[var(--bg)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.thumb} alt="" className="absolute inset-0 size-full object-cover" />
          <span className="absolute left-3 top-3"><TypeBadge type={TYPE_LABEL[post.type]} /></span>
        </div>
        <div className="grid content-start gap-5">
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-[var(--mute)]">
            <span>{fmtDay(post.posted_at)}, {new Date(post.posted_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' })}</span>
            <span className="chip">{post.theme}</span>
            {post.collab && <span className="chip">With @{post.collab_with[0]}</span>}
            <span className="chip l">#{d.rank.position} of {d.rank.of} by engagement</span>
          </div>
          <h1 className="text-[26px] font-extrabold leading-tight sm:text-[32px]">{post.caption}</h1>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map(([l, v, vs]) => (
              <div key={l} className="card grid gap-1 p-4">
                <span className="text-[12px] font-semibold text-[var(--mute)]">{l}</span>
                <b className="disp text-[26px] font-extrabold leading-none tabular-nums">{v}</b>
                {vs != null && <span className="text-[12px] font-bold tabular-nums" style={{ color: vs >= 0 ? p.good : p.bad }}>{vs >= 0 ? '+' : ''}{vs}% vs your average</span>}
              </div>
            ))}
          </div>
          <div className="flex items-start gap-3 rounded-[22px] bg-[var(--lime)] p-5">
            <Icon name="spark" /><p className="text-[16px] font-semibold">{d.why}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ActionButton label="Make more like this" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={() => router.push(`/planner/new?like=${shortcode}&why=${encodeURIComponent(d.why || '')}`)} />
            <button type="button" onClick={() => router.push(`/match?like=${shortcode}`)} className="text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Boost with creators</button>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.7fr]">
        <Block title="Caption" line={`${post.caption.length} characters, ${post.hashtags.length} hashtags, ${post.language.toUpperCase()}`}>
          <p className="text-[15px] leading-relaxed">{post.caption}</p>
          <div className="flex flex-wrap gap-1.5">{post.hashtags.map((h, i) => <span key={h + i} className="chip">{h}</span>)}</div>
        </Block>
        <Block title="Comments" line="What people said, sorted by our language model">
          {d.comment_split && <SplitBar parts={[{ label: 'Positive', value: d.comment_split.pos, color: p.good }, { label: 'Neutral', value: d.comment_split.neu, color: p.neutral }, { label: 'Negative', value: d.comment_split.neg, color: p.bad }]} />}
          <ul className="grid gap-2 sm:grid-cols-2">
            {(d.comments || []).map((c, i) => (
              <li key={i} className="flex items-start gap-3 rounded-2xl bg-[var(--stage)] px-4 py-3">
                <span className="mt-1.5 size-2 flex-none rounded-full" style={{ background: c.sentiment === 'pos' ? p.good : c.sentiment === 'neg' ? p.bad : p.neutral }} />
                <span className="min-w-0"><b className="text-[13px]">@{c.username}</b><span className="block text-[14px]">{c.text}</span></span>
              </li>
            ))}
          </ul>
        </Block>
      </div>

      <Block title="Similar posts" line={`Your other ${TYPE_LABEL[post.type].toLowerCase()}s`}>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">{d.similar.map((x) => <PostThumb key={x.shortcode} post={x} href={postHref(x.shortcode)} />)}</div>
      </Block>
    </div>
  )
}

function NavBtn({ href, label, icon }: { href: string | null; label: string; icon: 'left' | 'right' }) {
  const cls = 'inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] px-4 text-[13px] font-semibold'
  const arrow = <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2}><path d={icon === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} /></svg>
  if (!href) return <span className={cn(cls, 'opacity-40')}>{icon === 'left' && arrow}{label}{icon === 'right' && arrow}</span>
  return <Link href={href} className={cn(cls, 'hover:border-[var(--ink)]')}>{icon === 'left' && arrow}{label}{icon === 'right' && arrow}</Link>
}
