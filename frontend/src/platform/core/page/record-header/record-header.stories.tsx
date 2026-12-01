import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LINA, loading, LONG_NAME, NINE_DIGITS, OMAR, ready, ref } from '@/platform/kit/fixtures/core'
import { booking } from '@/platform/state/maps/booking.map'
import type { RecordHeaderProps } from './record-header.types'
import { RecordHeader, RecordHeaderSkeleton } from './record-header'

const FACTS = [{ label: 'Client', value: 'Brand Co' }, { label: 'Owner', value: 'Omar Khalil' }, { label: 'Posting', value: 'Thu 3 Dec' }, { label: 'Deliverables', value: '2 reels' }]
const BOOKING = ref('booking', 'Sara Haddad', { parent: 'campaign_summer_launch' })
const BASE = { entity: BOOKING, read: ready<unknown>({}), mark: <span>Mark</span>, map: booking, state: 'contracted', facts: FACTS, onVerb: () => undefined, back: { label: 'Summer Launch', href: '/work/campaigns/c1' } } satisfies RecordHeaderProps<string>

export default defineStories({
  id: 'core/page/record-header', layer: 'core', covers: ['02:record-header'],
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', render: () => <RecordHeader {...BASE} secondary={{ verb: 'assign', run: () => undefined }} more={[{ verb: 'releaseBooking', run: () => undefined }]} here={[OMAR, LINA]} /> },
    loading: { width: 'fill', render: () => <RecordHeaderSkeleton facts={4} /> },
    seeded: { width: 'fill', render: () => <RecordHeader {...BASE} read={loading<unknown>()} /> },
    compact: { width: 'panel', render: () => <RecordHeader {...BASE} form="compact" back={undefined} href="/work/campaigns/c1/bookings/b1" /> },
    condensed: { width: 'fill', render: () => <RecordHeader {...BASE} form="condensed" late /> },
    'long-name': { width: 'fill', render: () => <RecordHeader {...BASE} entity={{ ...BOOKING, name: LONG_NAME }} facts={FACTS.map((f) => ({ ...f, value: `${LONG_NAME} ${NINE_DIGITS}` }))} /> },
    arabic: { width: 'fill', render: () => <RecordHeader {...BASE} entity={{ ...BOOKING, name: ARABIC_NAME }} onRename={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <RecordHeader {...BASE} state={null} facts={[]} next={null} /> },
  },
})
