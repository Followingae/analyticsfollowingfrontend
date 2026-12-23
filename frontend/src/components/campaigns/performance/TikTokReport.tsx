'use client'

/**
 * The TikTok half of a campaign report. One component for the public link, the brand's
 * results and our own screen, so the three can never disagree.
 *
 * Every figure is TikTok's own public count. A count we could not read is a dash.
 */

import { Bookmark, ExternalLink, Heart, MessageCircle, Play, Send } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { compact, num, type TikTokPost, type TikTokResults } from '@/services/campaignPerformanceApi'

function Total({ label, value, sub }: { label: string; value: string; sub?: string | null }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="text-xs font-medium text-muted-foreground">{label}</div>
        <div className="mt-1.5 text-2xl font-semibold tabular-nums">{value}</div>
        {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
      </CardContent>
    </Card>
  )
}

function Count({ icon: Icon, value, what }: {
  icon: React.ComponentType<{ className?: string }>
  value: number | null
  what: string
}) {
  return (
    <span className="flex items-center gap-1" title={value == null ? `${what}: not visible` : `${num(value)} ${what}`}>
      <Icon className="h-3 w-3" />{compact(value)}
    </span>
  )
}

function VideoCard({ post, team }: { post: TikTokPost; team?: boolean }) {
  const handle = post.tiktok_username || post.creator_username || ''
  const other = post.creator_username && post.creator_username !== post.tiktok_username
    ? post.creator_username : null
  return (
    <a href={post.url} target="_blank" rel="noopener noreferrer"
       className="group flex flex-col overflow-hidden rounded-lg border bg-card transition-colors hover:bg-accent/40">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
        {post.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover_url} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
        {team && post.released === false && (
          <Badge variant="secondary" className="absolute left-2 top-2">Not released</Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-3">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar className="h-7 w-7">
            <AvatarImage src={post.avatar_url ?? undefined} alt="" />
            <AvatarFallback className="text-[10px]">{handle.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium">@{handle}</div>
            <div className="truncate text-[11px] text-muted-foreground">
              {[post.followers_count != null ? `${compact(post.followers_count)} followers` : null,
                other ? `Instagram @${other}` : null].filter(Boolean).join(' · ')}
            </div>
          </div>
          <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <div className="flex items-baseline justify-between gap-2 tabular-nums">
          <span className="flex items-center gap-1.5 text-base font-semibold">
            <Play className="h-3.5 w-3.5 self-center" />{num(post.views)}
            <span className="text-xs font-normal text-muted-foreground">views</span>
          </span>
          {post.engagement_rate != null && (
            <span className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{post.engagement_rate}%</span> engagement
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums text-muted-foreground">
          <Count icon={Heart} value={post.likes} what="likes" />
          <Count icon={MessageCircle} value={post.comments} what="comments" />
          <Count icon={Send} value={post.shares} what="shares" />
          <Count icon={Bookmark} value={post.saves} what="saves" />
        </div>
        <div className="flex min-h-5 items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>
            {post.posted_at
              ? new Date(post.posted_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
              : null}
          </span>
          {post.complimentary && (
            <Badge variant="outline" className="shrink-0 text-[10px] font-medium">Complimentary</Badge>
          )}
        </div>
      </div>
    </a>
  )
}

export function TikTokReport({ tiktok, team }: { tiktok: TikTokResults; team?: boolean }) {
  const t = tiktok.totals
  return (
    <div className="space-y-8">
      {t.posts > 0 && (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Total label="Videos" value={num(t.posts)}
                 sub={[`${t.creators} creator${t.creators === 1 ? '' : 's'}`,
                       t.complimentary ? `${t.complimentary} complimentary` : null].filter(Boolean).join(' · ')} />
          <Total label="Views" value={num(t.views)}
                 sub={t.combined_followers ? `${compact(t.combined_followers)} combined followers` : null} />
          <Total label="Engagement" value={num(t.engagement)}
                 sub={`${num(t.likes)} likes · ${num(t.comments)} comments · ${num(t.shares)} shares`} />
          <Total label="Engagement rate"
                 value={t.engagement_rate_by_views != null ? `${t.engagement_rate_by_views}%` : '—'}
                 sub={`Engagement ÷ views${t.saves != null ? ` · ${num(t.saves)} saves` : ''}`} />
        </section>
      )}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Videos</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiktok.posts.map((p) => <VideoCard key={p.id} post={p} team={team} />)}
        </div>
      </section>
    </div>
  )
}
