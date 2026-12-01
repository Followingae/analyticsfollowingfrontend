import { defineStories } from '@/platform/kit/define'
import { none, TIMELINE } from '@/platform/kit/fixtures/brand'
import { dayOf } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { TimelineField } from './timeline-field'

const P = { label: 'Timeline', onChange: none }

export default defineStories({
  id: 'brand/briefs/timeline-field', layer: 'brand', covers: ['07:timeline-field'],
  surfaces: ['brief'],
  do: ['Replaces the Timeline step and DateInput of components/brief/BriefSteps.tsx.'],
  waived: {
    loading: 'A field of a brief that is here already. While it is read the room draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <TimelineField {...P} value={TIMELINE} working={{ days: 24, tight: false }} /> },
    tight: { width: 'panel', render: () => <TimelineField {...P} value={{ ...TIMELINE, live_from: dayOf(6) }} working={{ days: 4, tight: true }} /> },
    monthly: { width: 'panel', render: () => <TimelineField {...P} value={TIMELINE} working={{ days: 24, tight: false }} monthly /> },
    quick: { width: 'panel', render: () => <TimelineField {...P} value={{}} working={null} form="quick" /> },
    read: { width: 'panel', render: () => <TimelineField {...P} value={TIMELINE} working={null} form="read" readOnly /> },
    empty: { width: 'panel', render: () => <TimelineField {...P} value={{}} working={null} /> },
    proposed: { width: 'panel', render: () => <TimelineField {...P} value={TIMELINE} working={null} proposed={['live_from']} onConfirm={none} /> },
    error: { width: 'panel', render: () => <TimelineField {...P} value={{ live_from: dayOf(-3) }} working={null} invalid /> },
    'long-name': { width: 'panel', render: () => <TimelineField {...P} value={{ ...TIMELINE, key_day_name: LONG_NAME }} working={{ days: NINE_DIGITS, tight: false }} /> },
    arabic: { width: 'panel', render: () => <TimelineField {...P} value={{ ...TIMELINE, key_day_name: ARABIC_LINE }} working={null} /> },
    phone: { width: 'panel', render: () => <TimelineField {...P} value={TIMELINE} working={{ days: 24, tight: false }} /> },
  },
})
