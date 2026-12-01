import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { participant, teamBrief } from '@/platform/kit/fixtures/domain'
import { ParticipantRow, ParticipantRowSkeleton } from './participant-row'

export default defineStories({
  id: 'domain/deliver/participant-row', layer: 'domain', covers: ['03:participant-row'],
  density: true,
  surfaces: ['review'],
  waived: {
    'by-role': 'Every role of the team reads the same row. It holds no amount, and who may answer an applicant is in the row\'s grants.',
  },
  stories: {
    default: { width: 'fill', render: () => <ParticipantRow row={participant(0)} form="applicant" href="/work/app-campaigns/a1/applicants?id=participant_0" onVerb={() => undefined} /> },
    active: { width: 'fill', render: () => <ParticipantRow row={participant(1, { state: 'approved', approvedAt: at(-3, '11:00'), fulfilment: { kind: 'visit', done: true, at: at(-1, '20:05') }, delivered: 2, toDeliver: 3, thread: 'talking' })} form="active" href="/work/app-campaigns/a1/creators?id=participant_1" onVerb={() => undefined} /> },
    'seats-full': { width: 'fill', render: () => <ParticipantRow row={participant(2, { blocked: { 'participant.decide': 'All 10 seats are filled.' } })} form="applicant" href="/work/app-campaigns/a1/applicants?id=participant_2" onVerb={() => undefined} /> },
    loading: { width: 'fill', render: () => <ParticipantRowSkeleton count={3} /> },
    'long-name': { width: 'fill', render: () => <ParticipantRow row={participant(0, { creator: teamBrief(0, { name: LONG_NAME, followers: NINE_DIGITS }), refused: LONG_NAME, delivered: NINE_DIGITS, toDeliver: NINE_DIGITS })} href="/work/app-campaigns/a1/applicants?id=participant_0" onVerb={() => undefined} /> },
    arabic: { width: 'fill', render: () => <ParticipantRow row={participant(0, { creator: teamBrief(0, { name: ARABIC_NAME }) })} href="/work/app-campaigns/a1/applicants?id=participant_0" onVerb={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <ParticipantRow row={participant(0, { state: null, appliedAt: null, approvedAt: null, fulfilment: null, delivered: null, toDeliver: null, thread: null })} form="finished" href="/work/app-campaigns/a1/creators?id=participant_0" onVerb={() => undefined} /> },
  },
})
