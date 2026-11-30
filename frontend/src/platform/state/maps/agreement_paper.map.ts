import { defineStates } from '../define'

/** mor_creator_payments.agreement_status */
export const agreementPaper = defineStates({
  entity: 'agreement_paper',
  order: ['pending', 'sent', 'signed'],
  states: {
    pending: { label: 'Not sent', tone: 'neutral', icon: 'filePen', owner: ['talent'], next: null, moves: {  } },
    sent: { label: 'Sent', tone: 'info', icon: 'send', owner: ['creator'], next: null, moves: {  } },
    signed: { label: 'Signed', tone: 'good', icon: 'fileSignature', owner: ['nobody'], next: null, moves: {  }, quiet: true, end: true },
  },
  from: { pending: 'pending', sent: 'sent', signed: 'signed' },
})
