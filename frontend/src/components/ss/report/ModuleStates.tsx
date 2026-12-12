'use client'

/**
 * Review mode for Competitors, Mentions and Match: ?state=<name> renders that state from fixtures,
 * without calling the server. Registered in ../review/registry.ts.
 */
import * as React from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { SsCreditsError } from '@/services/ssApi'
import { CreditsShort, EmptyState, ErrorState } from '../ui'
import { Block } from '../depth/kit'
import { CompetitorFindingsTab, HireTheirCreatorsTab } from '../modules/competitors/CompetitorFindings'
import { MentionsFindings } from '../modules/mentions/MentionsFindings'
import { CreatorRow, HireSheet } from './HireSheet'
import { FX_COMP, FX_MENTIONS, type HireCreator } from './intel'

const credits = () => new SsCreditsError('Not enough credits', 150, 40)

function Building({ title, steps }: { title: string; steps: string[] }) {
  return (
    <div className="stage grid gap-5 p-8 sm:p-10" role="status">
      <h2 className="disp text-[26px] font-bold">{title}</h2>
      <ol className="grid gap-3">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-3 text-[15px]">
            <span className={i === 0 ? 'grid size-7 place-items-center rounded-full bg-[var(--lime)] text-[12px] font-bold text-[#111]' : 'grid size-7 place-items-center rounded-full bg-[var(--bg)] text-[12px] font-bold text-[var(--mute)]'}>{i + 1}</span>
            <span className={i === 0 ? '' : 'text-[var(--mute)]'}>{s}</span>
          </li>
        ))}
      </ol>
      <Skeleton className="h-2 w-1/3 rounded-full" />
      <p className="text-[13px] text-[var(--mute)]">You can leave this page. We finish in the background and the results wait here.</p>
    </div>
  )
}

function SheetOpen({ creators, title, line, source }: { creators: HireCreator[]; title: string; line: string; source: 'competitor' | 'mention' | 'match' }) {
  const [open, setOpen] = React.useState(true)
  return (
    <>
      <Block title={title} line={line}><ul className="grid gap-2.5 lg:grid-cols-2">{creators.map((c) => <CreatorRow key={c.username} c={c} />)}</ul></Block>
      <HireSheet open={open} onOpenChange={setOpen} title={title} line={line} creators={creators} source={source} />
    </>
  )
}

export function CompetitorsReview({ state }: { state: string }) {
  switch (state) {
    case 'no_competitors': return <EmptyState icon="target" title="Pick the rivals you want to beat" line="Choose up to five brands. We read their posts and the creators who post for them, then show where they win and who to hire." />
    case 'building': return <Building title="Building your competitor set" steps={['Reading rival profiles', 'Reading their posts', 'Finding the creators who tag them', 'Comparing with you']} />
    case 'failed': return <ErrorState title="We could not finish reading your rivals" error={new Error('Nothing more will be charged. Try again, or remove a private account from the list.')} onRetry={() => undefined} />
    case 'out_of_credits': return <CreditsShort error={credits()} />
    case 'hire': return <HireTheirCreatorsTab range="90d" data={FX_COMP} />
    case 'hire_sheet': return <SheetOpen creators={FX_COMP.creators} title="Hire their creators" line="They already know your category." source="competitor" />
    default: return <CompetitorFindingsTab range="90d" data={FX_COMP} />
  }
}

export function MentionsReview({ state }: { state: string }) {
  switch (state) {
    case 'no_mentions': return <EmptyState icon="heart" title="No mentions yet" line="We check every week for posts that tag you. The first ones show here, with what they would have cost." />
    case 'building': return <Building title="Reading posts that tag you" steps={['Reading tagged posts', 'Reading each creator', 'Estimating what each post was worth']} />
    case 'failed': return <ErrorState title="We could not read your mentions" error={new Error('Nothing was charged. Try again in a minute.')} onRetry={() => undefined} />
    case 'out_of_credits': return <CreditsShort error={credits()} />
    case 'fans_sheet': return <SheetOpen creators={FX_MENTIONS.fans} title="Turn your best fans into paid creators" line="Ranked by the views their posts about you earned." source="mention" />
    default: return <MentionsFindings range="90d" data={FX_MENTIONS} />
  }
}

const FX_MATCH: HireCreator[] = FX_COMP.creators.map((c) => ({ ...c, worked_with: undefined, mentions: undefined }))

export function MatchReview({ state }: { state: string }) {
  switch (state) {
    case 'building': return <Building title="Finding your creators" steps={['Reading your brief', 'Ranking creators in our network', 'Checking prices and past work']} />
    case 'no_results': return <EmptyState icon="search" title="No creator fits all of that" line="Try a wider place, a bigger budget or fewer filters. Or ask our team to source them for you." />
    case 'failed': return <ErrorState title="The search did not finish" error={new Error('Nothing was charged. Run it again.')} onRetry={() => undefined} />
    case 'out_of_credits': return <CreditsShort error={credits()} />
    case 'pricing_sheet': return <SheetOpen creators={FX_MATCH} title="Get pricing for your top matches" line="We confirm availability and prices within one working day." source="match" />
    default: return (
      <Block title="24 creators fit" line="Each card says why the creator fits: category, past brand work, engagement and price.">
        <ul className="grid gap-2.5 lg:grid-cols-2">{FX_MATCH.map((c) => <CreatorRow key={c.username} c={{ ...c, mentions: undefined }} />)}</ul>
      </Block>
    )
  }
}
