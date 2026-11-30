import { defineStates } from '../define'

/** creator_payables.status, and payout_run_items.status while in a run. Blocked ends when the server's own check passes */
export const payable = defineStates({
  entity: 'payable',
  order: ['owed', 'approved', 'in_run', 'blocked', 'paid', 'cancelled'],
  states: {
    owed: { label: 'Owed', tone: 'warn', icon: 'handCoins', owner: ['founder'], next: 'approvePayable', moves: { approved: 'approvePayable', cancelled: 'cancelPayable' } },
    approved: { label: 'Approved', tone: 'info', icon: 'circleCheck', owner: ['founder'], next: 'addToRun', moves: { in_run: 'addToRun', paid: 'pay', cancelled: 'cancelPayable' } },
    in_run: { label: 'In a run', tone: 'info', icon: 'layers', owner: ['founder'], next: 'markExecuted', moves: { approved: 'removeFromRun' } },
    blocked: { label: 'Blocked', tone: 'bad', icon: 'circleAlert', owner: ['talent'], next: 'getBankDetails', moves: { cancelled: 'cancelPayable' } },
    paid: { label: 'Paid', tone: 'good', icon: 'wallet', owner: ['nobody'], next: null, moves: {  }, end: true },
    cancelled: { label: 'Cancelled', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { owed: 'owed', approved: 'approved', in_run: 'in_run', blocked: 'blocked', paid: 'paid', cancelled: 'cancelled', included: 'in_run' },
})
