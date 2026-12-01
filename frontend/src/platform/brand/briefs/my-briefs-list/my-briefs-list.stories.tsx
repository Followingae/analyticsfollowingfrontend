import type { ReactNode } from 'react'
import { useListState } from '@/platform/core/lists/list-state'
import type { List } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { BRIEF_ANSWERS, BRIEF_ROWS, briefRow, none } from '@/platform/kit/fixtures/brand'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, listFailed, listLoading, listOf, LONG_NAME, many, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Index } from '@/platform/templates/index-list'
import type { BriefRow } from './my-briefs-list.types'
import { BriefLine, MyBriefsList } from './my-briefs-list'

const L = { href: '/briefs/brief_0', proposalHref: null, onVerb: none }
function Briefs({ list, mayWrite = true }: { list: List<BriefRow>; mayWrite?: boolean }): ReactNode {
    const state = useListState('briefs.list', { views: [], filters: [] })
    return (
      <MyBriefsList state={state} list={list} mayWrite={mayWrite} href={(id) => `/briefs/${id}`} proposalHref={(p) => `/proposals/${p.id}`} onNew={none} onOpen={none} onVerb={none} invite={<p>New brief</p>}>
        {(index) => <Index {...index} />}
      </MyBriefsList>
    )
  }

export default defineStories({
  id: 'brand/briefs/my-briefs-list', layer: 'brand', covers: ['07:my-briefs-list'],
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', answers: BRIEF_ANSWERS, render: () => <Briefs list={listOf(BRIEF_ROWS)} /> },
    'draft-row': { width: 'panel', render: () => <BriefLine {...L} brief={briefRow(0)} /> },
    'sent-row': { width: 'panel', render: () => <BriefLine {...L} brief={briefRow(1)} /> },
    'proposal-row': { width: 'panel', render: () => <BriefLine {...L} brief={briefRow(3)} proposalHref="/proposals/proposal_1" /> },
    'withdrawn-row': { width: 'panel', render: () => <BriefLine {...L} brief={briefRow(1, { state: 'withdrawn', withdrawn: { at: at(-1, '11:00'), by: 'client' } })} /> },
    'no-budget-row': { width: 'panel', render: () => <BriefLine {...L} brief={briefRow(1, { budgetCents: null, pays: 'barter' })} /> },
    'mini-row': { width: 'panel', render: () => <BriefLine {...L} brief={briefRow(1)} form="mini" /> },
    'no-briefs': { width: 'fill', render: () => <Briefs list={listOf<BriefRow>([])} /> },
    'may-not-write': { width: 'fill', render: () => <Briefs list={listOf(BRIEF_ROWS)} mayWrite={false} /> },
    loading: { width: 'fill', render: () => <Briefs list={listLoading<BriefRow>()} /> },
    error: { width: 'fill', render: () => <Briefs list={listFailed<BriefRow>()} /> },
    'long-name': { width: 'fill', render: () => <Briefs list={listOf(many(3, (i) => briefRow(i, { name: LONG_NAME, budgetCents: NINE_DIGITS * 100 })))} /> },
    arabic: { width: 'fill', render: () => <Briefs list={listOf(many(3, (i) => briefRow(i, { name: ARABIC_LINE, editedBy: ARABIC_NAME })))} /> },
    phone: { width: 'fill', render: () => <Briefs list={listOf(BRIEF_ROWS)} /> },
  },
})
