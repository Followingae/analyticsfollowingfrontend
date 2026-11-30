import { defineStates } from '../define'

/** payout_runs.status; checked from when it was last checked */
export const payoutRun = defineStates({
  entity: 'payout_run',
  order: ['draft', 'checked', 'file_generated', 'executed', 'cancelled'],
  states: {
    draft: { label: 'Being built', tone: 'neutral', icon: 'layers', owner: ['founder'], next: 'checkRun', moves: { checked: 'checkRun', cancelled: 'cancelRun' } },
    checked: { label: 'Checked', tone: 'info', icon: 'listChecks', owner: ['founder'], next: 'makeFile', moves: { file_generated: 'makeFile', cancelled: 'cancelRun' } },
    file_generated: { label: 'In flight', tone: 'info', icon: 'fileDown', owner: ['founder'], next: 'markExecuted', moves: { executed: 'markExecuted', cancelled: 'cancelRun' } },
    executed: { label: 'Executed', tone: 'good', icon: 'circleCheck', owner: ['nobody'], next: null, moves: {  }, end: true },
    cancelled: { label: 'Cancelled', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { draft: 'draft', checked: 'checked', file_generated: 'file_generated', executed: 'executed', cancelled: 'cancelled' },
})
