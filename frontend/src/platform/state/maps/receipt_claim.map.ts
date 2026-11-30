import { defineStates } from '../define'

/** fa_receipt_scans.status */
export const receiptClaim = defineStates({
  entity: 'receipt_claim',
  order: ['pending_review', 'submitted', 'approved', 'claimed', 'rejected'],
  states: {
    pending_review: { label: 'To check', tone: 'info', icon: 'receiptText', owner: ['founder'], next: 'approveReceipt', moves: { approved: 'approveReceipt', rejected: 'rejectReceipt' } },
    submitted: { label: 'Submitted', tone: 'info', icon: 'send', owner: ['founder'], next: 'approveReceipt', moves: { approved: 'approveReceipt', rejected: 'rejectReceipt' } },
    approved: { label: 'Approved', tone: 'good', icon: 'circleCheck', owner: ['creator'], next: null, moves: {  } },
    claimed: { label: 'Claimed', tone: 'good', icon: 'wallet', owner: ['nobody'], next: null, moves: {  }, end: true },
    rejected: { label: 'Rejected', tone: 'neutral', icon: 'circleX', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { pending_review: 'pending_review', submitted: 'submitted', approved: 'approved', claimed: 'claimed', rejected: 'rejected' },
})
