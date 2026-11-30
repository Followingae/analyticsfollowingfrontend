import { defineStates } from '../define'

/** enrolment_links.status */
export const enrolment = defineStates({
  entity: 'enrolment',
  order: ['pending_approval', 'live', 'retracted', 'rejected', 'completed', 'expired'],
  states: {
    pending_approval: { label: 'Waiting approval', tone: 'info', icon: 'shieldCheck', owner: ['founder'], next: 'approveEnrolment', moves: { live: 'approveEnrolment', rejected: 'rejectEnrolment' } },
    live: { label: 'With the creator', tone: 'info', icon: 'send', owner: ['creator', 'talent'], next: 'chaseContent', moves: { retracted: 'retractEnrolment' } },
    retracted: { label: 'Retracted', tone: 'neutral', icon: 'undo2', owner: ['nobody'], next: null, moves: {  }, end: true },
    rejected: { label: 'Rejected', tone: 'neutral', icon: 'circleX', owner: ['nobody'], next: null, moves: {  }, end: true },
    completed: { label: 'Completed', tone: 'good', icon: 'circleCheck', owner: ['nobody'], next: null, moves: {  }, end: true },
    expired: { label: 'Expired', tone: 'neutral', icon: 'hourglass', owner: ['talent'], next: null, moves: {  }, end: true },
  },
  from: { pending_approval: 'pending_approval', live: 'live', retracted: 'retracted', rejected: 'rejected', completed: 'completed', expired: 'expired' },
})
