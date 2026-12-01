import { defineStories } from '@/platform/kit/define'
import { fromNow } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import type { CreateProps } from './create-flow.types'
import { Create } from './create-flow'
import { CreateSkeleton } from './create-flow.skeleton'

const STEPS: CreateProps['steps'] = [
    { id: 'client', label: 'Client', value: 'Brand Co', body: () => <p>Client</p> }, { id: 'creators', label: 'Creators', bad: true, body: () => <p>Creators</p> },
    { id: 'dates', label: 'Dates', body: () => <p>Dates</p> }, { id: 'review', label: 'Review', body: () => <p>Review</p> },
  ]
const create = (steps: CreateProps['steps'], more: Partial<CreateProps> = {}) => (
    <Create title="New campaign" steps={steps} at={steps[0]?.id ?? ''} onStep={() => undefined} summary={<p>Summary</p>} savedAt={fromNow(-1)} dirty={2} create={{ verb: 'newCampaign', run: () => undefined }} leave="/work/campaigns" {...more} />
  )

export default defineStories({
  id: 'templates/create-flow', layer: 'templates', covers: ['05:create-flow-template'],
  waived: {
    error: 'A step that reads something draws its own failure in its own place, and a create that was refused stands in the form. The template holds no read.',
    offline: 'The shell\'s line says the page is offline, and the button says the request did not go. What was typed stays where it was.',
    'no-access': 'A person who may not create this never reaches the page: the action that leads here is not drawn for them.',
    'ten-thousand': 'A flow has a handful of steps. A long list inside one is told in the story of the list that fills it.',
  },
  stories: {
    default: { width: 'fill', render: () => create(STEPS, { at: 'creators' }) },
    loading: { width: 'fill', render: () => <CreateSkeleton steps={4} summary /> },
    empty: { width: 'fill', render: () => create(STEPS.map((s) => ({ id: s.id, label: s.label, body: s.body })), { savedAt: null, dirty: 0 }) },
    'one-item': { width: 'fill', render: () => create(STEPS.slice(0, 1), { summary: undefined }) },
    editing: { width: 'fill', render: () => create(STEPS, { editing: true, title: 'Edit Summer Launch' }) },
    'long-name': { width: 'fill', render: () => create(STEPS.map((s) => ({ ...s, label: LONG_NAME, value: `${LONG_NAME} ${NINE_DIGITS}` })), { title: LONG_NAME }) },
    arabic: { width: 'fill', render: () => create(STEPS.map((s) => ({ ...s, value: ARABIC_NAME })), { title: ARABIC_NAME }) },
    phone: { width: 'fill', render: () => create(STEPS, { at: 'dates' }) },
  },
})
