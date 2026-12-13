'use client'

/**
 * Competitors, strategist view: what works for each rival, their creator collabs against their own
 * posts, where they beat you; then "Hire their creators" with what each creator's posts did, and
 * creators like theirs from our network.
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { Range } from '@/services/ssDepth'
import { ShortlistSheet } from '../../sell'
import { Avatar, ErrorState } from '../../ui'
import { Block } from '../../depth/kit'
import { fmtNum } from '../../depth/charts'
import { intelApi, type CompetitorIntel, type HireCreator } from '../../report/intel'
import { IntelFindings } from '../../report/IntelFindings'
import { CreatorRow, HireButton, HireSheet } from '../../report/HireSheet'

export function useCompIntel(range: Range) {
  return useQuery({ queryKey: ['ss', 'intel', 'competitors', range], queryFn: () => intelApi.competitors(range), staleTime: 5 * 60_000 })
}

export function CompetitorFindingsTab({ range, data }: { range: Range; data?: CompetitorIntel }) {
  const q = useCompIntel(range)
  const d = data ?? q.data
  const [rival, setRival] = React.useState<string>('all')
  if (!data && q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  if (!d) return <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-[260px] rounded-[26px] md:col-span-2" /><Skeleton className="h-[220px] rounded-[26px]" /><Skeleton className="h-[220px] rounded-[26px]" /></div>
  if (!d.has_data) return <Block title="No findings in this range" line="Your rivals posted nothing we could read in these dates. Try a longer range."><span /></Block>
  const r = d.per_rival.find((x) => x.username === rival)
  const list = r ? r.findings : d.findings
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap gap-2">
        {[{ username: 'all', full_name: 'Across your rivals', logo: null as string | null | undefined }, ...d.per_rival].map((x) => (
          <button key={x.username} type="button" onClick={() => setRival(x.username)} aria-pressed={rival === x.username}
            className={cn('inline-flex h-10 items-center gap-2 rounded-full border pl-1.5 pr-4 text-[13px] font-semibold transition-colors',
              rival === x.username ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] hover:border-[var(--ink)]', x.username === 'all' && 'pl-4')}>
            {x.username !== 'all' && <Avatar src={x.logo} name={x.username} size={28} />}{x.full_name}
          </button>
        ))}
      </div>
      <IntelFindings findings={list} creators={d.creators} source="competitor" />
      {r && r.best_posts.length > 0 && (
        <Block title="Their best posts">
          <div className="grid grid-cols-3 gap-3">
            {r.best_posts.map((p) => (
              <a key={p.shortcode} href={p.url || `https://www.instagram.com/p/${p.shortcode}/`} target="_blank" rel="noreferrer" className="grid gap-2">
                {p.thumb ? <img src={p.thumb} alt="" className="aspect-[4/5] w-full rounded-[18px] object-cover" /> : <span className="aspect-[4/5] rounded-[18px] bg-[var(--stage)]" />}
                <span className="text-[13px] font-semibold">{p.er_pct != null ? `${p.er_pct.toFixed(2)}% engagement` : ''}{p.views ? ` / ${fmtNum(p.views)} views` : ''}</span>
              </a>
            ))}
          </div>
        </Block>
      )}
    </div>
  )
}

export function HireTheirCreatorsTab({ range, data }: { range: Range; data?: CompetitorIntel }) {
  const q = useCompIntel(range)
  const d = data ?? q.data
  const [picked, setPicked] = React.useState<Set<string>>(new Set())
  const [open, setOpen] = React.useState(false)
  const [like, setLike] = React.useState(false)
  const [filter, setFilter] = React.useState('all')
  if (!data && q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  if (!d) return <Skeleton className="h-[420px] rounded-[28px]" />
  const rows: HireCreator[] = d.creators.filter((c) => filter === 'all' || c.worked_with?.includes(filter))
  if (!d.creators.length) return <Block title="No creator posts for your rivals yet" line="When creators tag your rivals, they show here with what their posts did."><span /></Block>
  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const chosen = d.creators.filter((c) => c.profile_id && picked.has(c.profile_id))
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Block title="Hire their creators"
        right={<HireButton label={chosen.length ? `Get pricing for ${chosen.length}` : 'Get pricing'} onClick={() => setOpen(true)} />}>
        <div className="mb-4 flex flex-wrap gap-2">
          {['all', ...d.per_rival.map((r) => r.username)].map((u) => (
            <button key={u} type="button" onClick={() => setFilter(u)} aria-pressed={filter === u}
              className={cn('h-9 rounded-full border px-3.5 text-[13px] font-semibold', filter === u ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)]')}>
              {u === 'all' ? 'All rivals' : `@${u}`}
            </button>
          ))}
        </div>
        <ul className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => <CreatorRow key={c.username} c={c} on={!!c.profile_id && picked.has(c.profile_id)} onToggle={c.profile_id ? () => toggle(c.profile_id!) : undefined} />)}
        </ul>
      </Block>
      <button type="button" onClick={() => setLike(true)} className="group flex items-center gap-3 rounded-[22px] border border-dashed border-[var(--line2)] p-4 text-left transition-colors hover:border-[var(--ink)]">
        <span className="flex -space-x-2">{d.creators.slice(0, 3).map((c) => <Avatar key={c.username} src={c.avatar_url} name={c.username} size={32} className="ring-2 ring-[var(--bg)] grayscale" />)}</span>
        <b className="flex-1 text-[14px]">Creators like theirs, from our network</b>
        <span className="text-[13px] font-semibold text-[var(--mute)] transition-transform group-hover:translate-x-1">Show →</span>
      </button>
      <HireSheet open={open} onOpenChange={setOpen} title={chosen.length ? `Get pricing for ${chosen.length} creators` : 'Their creators'}
        line=""
        creators={chosen.length ? chosen : d.creators} source="competitor" preselect={chosen.map((c) => c.username)} />
      <ShortlistSheet open={like} onOpenChange={setLike} need={{ need: 'Creators like the ones my rivals hire', exclude: d.creators.map((c) => c.username), count: 8 }} />
    </div>
  )
}
