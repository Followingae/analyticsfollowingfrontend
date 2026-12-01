import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { RecordSheet, RecordSheetSkeleton } from './record-sheet'

const TABS = [{ id: 'overview', label: 'Overview', body: <p>Overview</p> }, { id: 'content', label: 'Content', body: <p>Content</p> }]

export default defineStories({
  id: 'core/overlays/record-sheet', layer: 'core', covers: ['02:record-sheet'],
  waived: {
    'no-data': 'A sheet is opened on a record. A record that is not there, or not this person\'s, is an ErrorState inside the sheet, drawn by its body.',
  },
  stories: {
    default: { width: 'panel', render: () => <RecordSheet label="Booking of Sara Haddad" href="/work/campaigns/c1/bookings/b1" header={<p>Header</p>} tabs={TABS} foot={<p>Foot</p>} onStep={() => undefined} onClose={() => undefined} /> },
    loading: { width: 'panel', render: () => <RecordSheetSkeleton width="l" tabs={2} /> },
    changed: { width: 'panel', render: () => <RecordSheet label="Booking of Sara Haddad" width="wide" changed={{ line: 'Updated by Talent just now', onRefresh: () => undefined }} onClose={() => undefined}><p>Body</p></RecordSheet> },
    'long-name': { width: 'panel', render: () => <RecordSheet label={LONG_NAME} onClose={() => undefined}><p>{LONG_NAME}</p></RecordSheet> },
    arabic: { width: 'panel', render: () => <RecordSheet label={ARABIC_NAME} href={null} onClose={() => undefined}><p dir="auto">{ARABIC_LINE}</p></RecordSheet> },
  },
})
