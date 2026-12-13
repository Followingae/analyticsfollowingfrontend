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

function Building({ title, steps, faces = [] }: { title: string; steps: string[]; faces?: (string | null | undefined)[] }) {
  const [i, setI] = React.useState(0)
  React.useEffect(() => { const t = setInterval(() => setI((x) => Math.min(x + 1, steps.length - 1)), 2200); return () => clearInterval(t) }, [steps.length])
  const pct = Math.round(((i + 0.6) / steps.length) * 100)
  return (
    <div className="stage relative grid place-items-center gap-7 overflow-hidden px-6 py-14 text-center" role="status">
      <div className="relative grid size-40 place-items-center">
        <span className="absolute inset-0 animate-[spin_9s_linear_infinite] rounded-full border border-dashed border-[var(--line2)]" />
        <span className="absolute inset-5 animate-[spin_14s_linear_infinite_reverse] rounded-full border border-[var(--line)]" />
        {faces.slice(0, 5).map((f, n) => (
          <span key={n} className="absolute left-1/2 top-1/2 size-10" style={{ transform: `rotate(${n * 72}deg) translateY(-80px) rotate(${-n * 72}deg)`, marginLeft: -20, marginTop: -20 }}>
            {f ? <img src={f} alt="" className="size-10 rounded-full object-cover ring-2 ring-[var(--bg)]" /> : <span className="block size-10 rounded-full bg-[var(--bg)] ring-2 ring-[var(--line)]" />}
          </span>
        ))}
        <span className="grid size-16 place-items-center rounded-full bg-[var(--lime)] text-[#111] shadow-[0_0_0_12px_rgba(215,242,92,.25)] animate-pulse">
          <svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z" fill="currentColor" /></svg>
        </span>
      </div>
      <h2 className="disp m-0 text-[30px] font-bold leading-tight">{title}</h2>
      <div className="grid w-full max-w-[420px] gap-2">
        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg)]"><div className="h-full rounded-full bg-[var(--ink)] transition-[width] duration-1000" style={{ width: `${pct}%` }} /></div>
        <span key={i} className="text-[14px] font-semibold text-[var(--ink2)] animate-in fade-in slide-in-from-bottom-1">{steps[i]}</span>
      </div>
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

function RivalPicker() {
  const { Build } = require('../modules/CompetitorsModule') as typeof import('../modules/CompetitorsModule')
  return <Build data={{ state: 'none' } as never} onBuilding={() => {}} onDone={() => {}} />
}

export function CompetitorsReview({ state }: { state: string }) {
  switch (state) {
    case 'no_competitors': return <RivalPicker />
    case 'building': { const { Build } = require('../modules/CompetitorsModule') as typeof import('../modules/CompetitorsModule'); return <Build data={{ state: 'building', job: { state: 'running', steps: [] } } as never} onBuilding={() => {}} onDone={() => {}} /> }
    case 'failed': return <ErrorState title="We could not finish reading your rivals" error={new Error('Nothing more will be charged. Try again, or remove a private account from the list.')} onRetry={() => undefined} />
    case 'out_of_credits': return <CreditsShort error={credits()} />
    case 'hire': return <HireTheirCreatorsTab range="90d" data={FX_COMP} />
    case 'hire_sheet': return <SheetOpen creators={FX_COMP.creators} title="Hire their creators" line="They already know your category." source="competitor" />
    default: { const { CompetitorsOverview } = require('../modules/competitors/CompetitorsOverview') as typeof import('../modules/competitors/CompetitorsOverview'); return <CompetitorsOverview /> }
  }
}

export function MentionsReview({ state }: { state: string }) {
  switch (state) {
    case 'no_mentions': return <EmptyState icon="heart" title="No mentions yet" line="We check every week for posts that tag you. The first ones show here, with what they would have cost." />
 case 'building': return <Building title="Reading posts that tag you" faces={FX_MENTIONS.fans.map((f) => f.avatar_url)} steps={['Reading tagged posts', 'Reading each creator', 'Estimating what each post was worth']} />
    case 'failed': return <ErrorState title="We could not read your mentions" error={new Error('Nothing was charged. Try again in a minute.')} onRetry={() => undefined} />
    case 'out_of_credits': return <CreditsShort error={credits()} />
    case 'fans_sheet': return <SheetOpen creators={FX_MENTIONS.fans} title="Turn your best fans into paid creators" line="Ranked by the views their posts about you earned." source="mention" />
    default: { const { MentionsDepth } = require('../modules/mentions/MentionsDepth') as typeof import('../modules/mentions/MentionsDepth'); return <MentionsDepth /> }
  }
}

const FX_MATCH: HireCreator[] = FX_COMP.creators.map((c) => ({ ...c, worked_with: undefined, mentions: undefined }))

export function MatchReview({ state }: { state: string }) {
  switch (state) {
    case 'building': return <Building title="Finding your creators" faces={FX_MATCH.map((c) => c.avatar_url)} steps={['Reading your brief', 'Ranking creators in our network', 'Checking prices and past work']} />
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
