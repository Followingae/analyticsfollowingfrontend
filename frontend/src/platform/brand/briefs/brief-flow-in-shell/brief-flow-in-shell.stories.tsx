import { defineStories } from '@/platform/kit/define'
import { BRIEF_ACTS, BRIEF_ANSWERS, BRIEF_OFFER, BRIEF_OFFLINE, BRIEF_SCHEMA, BRIEF_STALE, briefDraft, broken, EMPTY, LONG_TEXT, QUESTIONS, readOf, STEPS, waiting } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Room } from '@/platform/templates/room'
import type { RoomProps } from '@/platform/templates/types'
import type { BriefDraft } from './brief-flow-in-shell.types'
import { BriefFlowInShell } from './brief-flow-in-shell'
import { BriefFlowInShellSkeleton } from './brief-flow-in-shell.skeleton'

const room = (p: RoomProps) => <Room {...p} />
const P = { acts: BRIEF_ACTS, schema: BRIEF_SCHEMA, steps: STEPS, questions: QUESTIONS, offer: BRIEF_OFFER, place: 'brief:brief_0', close: { label: 'Briefs', href: '/briefs' }, homeHref: '/dashboard', sent: (d: BriefDraft) => <p>{d.name}</p> }

export default defineStories({
  id: 'brand/briefs/brief-flow-in-shell', layer: 'brand', covers: ['07:brief-flow-in-shell'],
  surfaces: ['brief'],
  do: ['Replaces Header, Rail, BottomBar, Start, Page and Center of components/brief/BriefFlow.tsx and the Stepper of components/brief/ui.tsx.'],
  dont: ['Never a light page inside the room, and no required field.'],
  stories: {
    default: { width: 'fill', answers: BRIEF_ANSWERS, render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft())}>{room}</BriefFlowInShell> },
    start: { width: 'fill', answers: BRIEF_ANSWERS, render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft(EMPTY))}>{room}</BriefFlowInShell> },
    'without-the-helper': { width: 'fill', render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft({ ...EMPTY, assist: { on: 'off', last: null } }))}>{room}</BriefFlowInShell> },
    quick: { width: 'fill', render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft({ path: 'quick', step: 'compensation' }))}>{room}</BriefFlowInShell> },
    'filled-by-the-helper': { width: 'fill', render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft({ proposed: ['campaign.name', 'audience.markets'] }))}>{room}</BriefFlowInShell> },
    review: { width: 'fill', answers: BRIEF_ANSWERS, render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft({ step: 'review' }))}>{room}</BriefFlowInShell> },
    sent: { width: 'fill', render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft({ readOnly: true }))}>{room}</BriefFlowInShell> },
    link: { width: 'fill', render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft({ step: 'contact' }))} form="link" homeHref={null} place={null}>{room}</BriefFlowInShell> },
    loading: { width: 'fill', render: () => <BriefFlowInShellSkeleton at="question" /> },
    waiting: { width: 'fill', render: () => <BriefFlowInShell {...P} brief={waiting('brief')}>{room}</BriefFlowInShell> },
    error: { width: 'fill', render: () => <BriefFlowInShell {...P} brief={broken('brief')}>{room}</BriefFlowInShell> },
    'not-there': { width: 'fill', render: () => <BriefFlowInShell {...P} brief={broken('brief', 404)}>{room}</BriefFlowInShell> },
    'not-saved': { width: 'fill', answers: BRIEF_OFFLINE, render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft())}>{room}</BriefFlowInShell> },
    'two-tabs': { width: 'fill', answers: BRIEF_STALE, render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft())}>{room}</BriefFlowInShell> },
    'long-name': { width: 'fill', render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft({ name: LONG_NAME, answers: { campaign: { name: LONG_NAME, product: LONG_TEXT, background: LONG_TEXT }, compensation: { mode: 'paid', budget_aed: NINE_DIGITS } } }))}>{room}</BriefFlowInShell> },
    arabic: { width: 'fill', render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft({ name: ARABIC_NAME, answers: { campaign: { name: ARABIC_NAME, background: ARABIC_LINE } } }))}>{room}</BriefFlowInShell> },
    phone: { width: 'fill', render: () => <BriefFlowInShell {...P} brief={readOf('brief', briefDraft())}>{room}</BriefFlowInShell> },
  },
})
