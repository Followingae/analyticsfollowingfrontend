import { defineStates } from '../define'

/** fa_withdrawals.status */
export const withdrawal = defineStates({
  entity: 'withdrawal',
  order: ['processing', 'pending_manual_payout', 'completed', 'rejected', 'cancelled'],
  states: {
    processing: { label: 'Processing', tone: 'info', icon: 'loader', owner: ['system'], next: null, moves: {  } },
    pending_manual_payout: { label: 'To pay', tone: 'warn', icon: 'handCoins', owner: ['founder'], next: 'approveWithdrawal', moves: { completed: 'approveWithdrawal', rejected: 'rejectWithdrawal' } },
    completed: { label: 'Paid', tone: 'good', icon: 'wallet', owner: ['nobody'], next: null, moves: {  }, end: true },
    rejected: { label: 'Rejected', tone: 'neutral', icon: 'circleX', owner: ['nobody'], next: null, moves: {  }, end: true },
    cancelled: { label: 'Cancelled', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { processing: 'processing', pending_manual_payout: 'pending_manual_payout', completed: 'completed', rejected: 'rejected', cancelled: 'cancelled' },
})
