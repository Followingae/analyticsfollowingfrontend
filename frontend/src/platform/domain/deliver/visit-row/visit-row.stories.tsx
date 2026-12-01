import { defineStories } from '@/platform/kit/define'
import { fromNow } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { teamBrief, visitLine } from '@/platform/kit/fixtures/domain'
import { VisitRow, VisitRowSkeleton } from './visit-row'

export default defineStories({
  id: 'domain/deliver/visit-row', layer: 'domain', covers: ['03:visit-row'],
  density: true,
  surfaces: ['review'],
  waived: {
    'by-role': 'Every role of the team reads the same row. It holds no amount, and who may record a visit is in the row\'s grants.',
  },
  stories: {
    default: { width: 'fill', render: () => <VisitRow row={visitLine(0)} href="/work/app-campaigns/a1/visits?id=visit_0" onVerb={() => undefined} /> },
    late: { width: 'fill', render: () => <VisitRow row={visitLine(1, { state: 'visit_day', slot: fromNow(-20), lateToSlot: true })} href="/work/app-campaigns/a1/visits?id=visit_1" onVerb={() => undefined} /> },
    block: { width: 'panel', render: () => <VisitRow row={visitLine(2, { state: 'recorded', recordedBy: 'code' })} form="block" href="/work/calendar?id=visit_2" onVerb={() => undefined} /> },
    loading: { width: 'fill', render: () => <VisitRowSkeleton count={3} /> },
    'long-name': { width: 'fill', render: () => <VisitRow row={visitLine(0, { creator: teamBrief(0, { name: LONG_NAME }), venue: LONG_NAME, area: LONG_NAME })} href="/work/app-campaigns/a1/visits?id=visit_0" onVerb={() => undefined} /> },
    arabic: { width: 'fill', render: () => <VisitRow row={visitLine(0, { creator: teamBrief(0, { name: ARABIC_NAME }), venue: ARABIC_NAME })} href="/work/app-campaigns/a1/visits?id=visit_0" onVerb={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <VisitRow row={visitLine(0, { slot: null, state: 'not_booked', area: null, mapHref: null, checkedInAt: null, near: null, recordedBy: null, contentDue: null })} href="/work/app-campaigns/a1/visits?id=visit_0" onVerb={() => undefined} /> },
  },
})
