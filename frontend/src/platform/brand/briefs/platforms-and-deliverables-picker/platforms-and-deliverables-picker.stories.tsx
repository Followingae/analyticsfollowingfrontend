import { defineStories } from '@/platform/kit/define'
import { BRIEF_OFFER, DELIVERABLES, none } from '@/platform/kit/fixtures/brand'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { PlatformsAndDeliverablesPicker } from './platforms-and-deliverables-picker'

const P = { label: 'Platforms and deliverables', formats: BRIEF_OFFER.formats, onChange: none }

export default defineStories({
  id: 'brand/briefs/platforms-and-deliverables-picker', layer: 'brand', covers: ['07:platforms-and-deliverables-picker'],
  surfaces: ['brief'],
  do: ['Replaces the platform and format pickers of components/brief/BriefSteps.tsx.'],
  dont: ['Never a price. The DeliverablePicker of the team is another part.'],
  waived: {
    loading: 'A field of a brief that is here already. While it is read the room draws its skeleton.',
    arabic: 'It draws marks, counts and words of ours. No words anybody typed stand in it.',
  },
  stories: {
    default: { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={DELIVERABLES} /> },
    quick: { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={{ platforms: ['instagram'] }} form="quick" /> },
    read: { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={DELIVERABLES} form="read" readOnly /> },
    empty: { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={{}} /> },
    'without-a-format': { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={{ platforms: ['tiktok', 'snapchat'], deliverables: [] }} /> },
    'advise-me': { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={{ ...DELIVERABLES, count: null, advise: true }} /> },
    proposed: { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={DELIVERABLES} proposed={['deliverables']} onConfirm={none} /> },
    error: { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={DELIVERABLES} invalid /> },
    'long-name': { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={{ ...DELIVERABLES, count: NINE_DIGITS }} formats={{ ...BRIEF_OFFER.formats, instagram: [{ format: 'reel', label: LONG_NAME }] }} /> },
    phone: { width: 'panel', render: () => <PlatformsAndDeliverablesPicker {...P} value={DELIVERABLES} /> },
  },
})
