import { defineStates } from '../define'

/** mor_creator_payments.status and mor_payment_batches.status */
export const contractPayment = defineStates({
  entity: 'contract_payment',
  order: ['draft', 'awaiting_payment', 'funded', 'paid', 'cancelled'],
  states: {
    draft: { label: 'Draft', tone: 'neutral', icon: 'filePen', owner: ['leadership'], next: null, moves: {  } },
    awaiting_payment: { label: 'Waiting for funds', tone: 'info', icon: 'hourglass', owner: ['client'], next: 'fundContract', moves: { funded: 'fundContract' } },
    funded: { label: 'Funded', tone: 'info', icon: 'wallet', owner: ['founder'], next: 'payContract', moves: { paid: 'payContract' } },
    paid: { label: 'Paid', tone: 'good', icon: 'circleCheck', owner: ['nobody'], next: null, moves: {  }, end: true },
    cancelled: { label: 'Cancelled', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { draft: 'draft', awaiting_payment: 'awaiting_payment', funded: 'funded', paid: 'paid', cancelled: 'cancelled' },
})
