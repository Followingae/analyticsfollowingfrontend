import { defineStories } from '@/platform/kit/define'
import { location, LONG_TEXT, none, VISIT } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, many, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { VisitLocationsField } from './visit-locations-field'

const P = { label: 'Visit', onChange: none }

export default defineStories({
  id: 'brand/briefs/visit-locations-field', layer: 'brand', covers: ['07:visit-locations-field'],
  surfaces: ['brief'],
  do: ['Replaces the Visit step of components/brief/BriefSteps.tsx.'],
  waived: {
    loading: 'A field of a brief that is here already. While it is read the room draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <VisitLocationsField {...P} value={VISIT} /> },
    off: { width: 'panel', render: () => <VisitLocationsField {...P} value={{ needed: false }} /> },
    'not-said': { width: 'panel', render: () => <VisitLocationsField {...P} value={{}} /> },
    several: { width: 'panel', render: () => <VisitLocationsField {...P} value={{ ...VISIT, locations: many(3, location) }} /> },
    pickup: { width: 'panel', render: () => <VisitLocationsField {...P} value={VISIT} form="pickup" /> },
    read: { width: 'panel', render: () => <VisitLocationsField {...P} value={VISIT} form="read" readOnly /> },
    'place-not-found': { width: 'panel', render: () => <VisitLocationsField {...P} value={VISIT} unfound={[0]} /> },
    proposed: { width: 'panel', render: () => <VisitLocationsField {...P} value={VISIT} proposed={['locations']} onConfirm={none} /> },
    error: { width: 'panel', render: () => <VisitLocationsField {...P} value={VISIT} invalid /> },
    'long-name': { width: 'panel', render: () => <VisitLocationsField {...P} value={{ needed: true, locations: [{ ...location(0), name: LONG_NAME, address: LONG_NAME, per_slot: NINE_DIGITS, notes: LONG_TEXT }] }} /> },
    arabic: { width: 'panel', render: () => <VisitLocationsField {...P} value={{ needed: true, locations: [{ ...location(0), name: ARABIC_NAME, notes: ARABIC_LINE }] }} /> },
    phone: { width: 'panel', render: () => <VisitLocationsField {...P} value={VISIT} /> },
  },
})
