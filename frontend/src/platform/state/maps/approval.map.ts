import { defineStates } from '../define'

/** one approvals feed: submissions and the other sources */
export const approval = defineStates({
  entity: 'approval',
  order: ['pending', 'scheduled', 'approved', 'sent_back', 'rejected', 'withdrawn', 'expired', 'failed', 'uncertain'],
  states: {
    pending: { label: 'Waiting', tone: 'info', icon: 'shieldCheck', owner: ['founder'], next: 'approve', moves: { approved: 'approve', sent_back: 'sendBack', rejected: 'reject', withdrawn: 'withdrawAsk' }, limit: [2,5] },
    scheduled: { label: 'Approved, going out', tone: 'good', icon: 'timer', owner: ['nobody'], next: null, moves: {  } },
    approved: { label: 'Approved', tone: 'good', icon: 'circleCheck', owner: ['nobody'], next: null, moves: {  }, end: true },
    sent_back: { label: 'Sent back', tone: 'warn', icon: 'cornerUpLeft', owner: ['talent', 'account'], next: 'resubmit', moves: { pending: 'resubmit', withdrawn: 'withdrawAsk' } },
    rejected: { label: 'Rejected', tone: 'neutral', icon: 'circleX', owner: ['nobody'], next: null, moves: {  }, end: true },
    withdrawn: { label: 'Taken back', tone: 'neutral', icon: 'undo2', owner: ['nobody'], next: null, moves: {  }, end: true },
    expired: { label: 'Expired', tone: 'neutral', icon: 'hourglass', owner: ['nobody'], next: null, moves: {  }, end: true },
    failed: { label: 'Did not go through', tone: 'bad', icon: 'circleAlert', owner: ['founder'], next: 'retry', moves: { approved: 'retry' } },
    uncertain: { label: 'Not sure it went through', tone: 'bad', icon: 'circleQuestionMark', owner: ['founder'], next: 'retry', moves: { approved: 'retry', rejected: 'reject' } },
  },
  from: { pending: 'pending', scheduled: 'scheduled', approved: 'approved', sent_back: 'sent_back', rejected: 'rejected', withdrawn: 'withdrawn', expired: 'expired', failed: 'failed', uncertain: 'uncertain', executed: 'approved', executing: 'approved' },
})
