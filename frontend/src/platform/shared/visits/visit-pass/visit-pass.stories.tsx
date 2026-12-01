import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { visit } from '@/platform/kit/fixtures/domain'
import { VisitPass, VisitPassSkeleton } from './visit-pass'

export default defineStories({
  id: 'shared/visits/visit-pass', layer: 'shared', covers: ['03:visit-pass'],
  surfaces: ['review'],
  stories: {
    default: { render: () => <VisitPass visit={visit(0)} onVerb={() => undefined} /> },
    'checked-in': { render: () => <VisitPass visit={visit(1, { state: 'checked_in', checkedInAt: at(0, '13:42'), near: { is: 'within', metres: 120 }, recordedBy: 'here' })} /> },
    line: { width: 'panel', render: () => <VisitPass visit={visit(2, { state: 'recorded', recordedBy: 'venue' })} form="line" /> },
    loading: { render: () => <VisitPassSkeleton /> },
    'long-name': { render: () => <VisitPass visit={visit(0, { venue: LONG_NAME, area: LONG_NAME, creator: { id: 'creator_0', name: LONG_NAME, handle: 'sara.haddad', image: null }, near: { is: 'within', metres: NINE_DIGITS } })} /> },
    arabic: { render: () => <VisitPass visit={visit(0, { venue: ARABIC_NAME, creator: { id: 'creator_0', name: ARABIC_NAME, handle: 'sara.haddad', image: null } })} /> },
    'no-data': { render: () => <VisitPass visit={visit(0, { slot: null, state: 'not_booked', area: null, mapHref: null, checkedInAt: null, near: null, recordedBy: null })} /> },
    phone: { width: 'panel', render: () => <VisitPass visit={visit(1, { state: 'visit_day' })} onVerb={() => undefined} /> },
  },
})
