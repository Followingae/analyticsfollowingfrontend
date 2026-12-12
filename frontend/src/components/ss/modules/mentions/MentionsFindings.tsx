'use client'

/**
 * Mentions, strategist view: who drives the most reach for you for free, which kind of mention
 * works, and the one move that follows: turn your best fans into paid creators.
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import type { Range } from '@/services/ssDepth'
import { ErrorState } from '../../ui'
import { Block } from '../../depth/kit'
import { intelApi, type MentionIntel } from '../../report/intel'
import { IntelFindings } from '../../report/IntelFindings'
import { CreatorRow, HireButton, HireSheet } from '../../report/HireSheet'

export function MentionsFindings({ range, data }: { range: Range; data?: MentionIntel }) {
  const q = useQuery({ queryKey: ['ss', 'intel', 'mentions', range], queryFn: () => intelApi.mentions(range), staleTime: 5 * 60_000, enabled: !data })
  const d = data ?? q.data
  const [open, setOpen] = React.useState(false)
  if (!data && q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  if (!d) return <Skeleton className="h-[260px] rounded-[26px]" />
  if (!d.has_data) return null   // the overview below says there were no mentions in this range
  const top = d.fans.slice(0, 4)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <IntelFindings findings={d.findings} creators={d.fans} source="mention" />
      <Block title="Turn your best fans into paid creators" line="They already post about you without a brief. A paid post from them, with the rights to reuse it, starts from a known audience."
        right={<HireButton label="Get pricing" onClick={() => setOpen(true)} />}>
        <ul className="grid gap-2.5 lg:grid-cols-2">{top.map((c) => <CreatorRow key={c.username} c={c} />)}</ul>
      </Block>
      <HireSheet open={open} onOpenChange={setOpen} title="Turn your best fans into paid creators" line="Ranked by the views their posts about you earned."
        creators={d.fans} source="mention" />
    </div>
  )
}
