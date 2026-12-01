import { defineStories } from '@/platform/kit/define'
import { BRIEF_OFFER, LONG_TEXT, none, QUESTIONS, TIMELINE } from '@/platform/kit/fixtures/brand'
import { dayOf } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE } from '@/platform/kit/fixtures/core'
import { QuickBrief, QuickBriefSkeleton } from './quick-brief'

const NONE: readonly string[] = []
const P = { questions: QUESTIONS, proposed: NONE, offer: BRIEF_OFFER, working: null, onAnswer: none, onConfirm: none, onMore: none }

export default defineStories({
  id: 'brand/briefs/quick-brief', layer: 'brand', covers: ['07:quick-brief'],
  surfaces: ['brief'],
  do: ['Replaces Tile, Tiles, Pill and Question of components/brief/Quick.tsx.'],
  stories: {
    default: { width: 'fill', render: () => <QuickBrief {...P} at="campaign.objectives" answers={{}} /> },
    answered: { width: 'fill', render: () => <QuickBrief {...P} at="campaign.objectives" answers={{ campaign: { objectives: ['launch'] } }} /> },
    field: { width: 'fill', render: () => <QuickBrief {...P} at="campaign.product" answers={{}} /> },
    deliverables: { width: 'fill', render: () => <QuickBrief {...P} at="deliverables" answers={{ platforms: ['instagram'] }} /> },
    budget: { width: 'fill', render: () => <QuickBrief {...P} at="compensation" answers={{ compensation: { mode: 'paid' } }} /> },
    last: { width: 'fill', render: () => <QuickBrief {...P} questions={QUESTIONS.slice(-1)} at="timeline" answers={{ timeline: TIMELINE }} /> },
    'filled-by-the-helper': { width: 'fill', render: () => <QuickBrief {...P} at="campaign.product" answers={{ campaign: { product: 'A new menu' } }} proposed={['campaign.product']} /> },
    loading: { width: 'fill', render: () => <QuickBriefSkeleton tiles={6} /> },
    error: { width: 'fill', render: () => <QuickBrief {...P} at="timeline" answers={{ timeline: { live_from: dayOf(-3) } }} refusal="Pick a date from today." /> },
    'long-name': { width: 'fill', render: () => <QuickBrief {...P} at="campaign.product" answers={{ campaign: { product: LONG_TEXT } }} /> },
    arabic: { width: 'fill', render: () => <QuickBrief {...P} at="campaign.product" answers={{ campaign: { product: ARABIC_LINE } }} /> },
    phone: { width: 'fill', render: () => <QuickBrief {...P} at="campaign.objectives" answers={{}} /> },
  },
})
