import { defineStates } from '../define'

/** server field state; campaign_invoices.status until it is sent */
export const invoice = defineStates({
  entity: 'invoice',
  order: ['draft', 'awaiting_approval', 'issued', 'part_paid', 'paid', 'void'],
  states: {
    draft: { label: 'Draft', tone: 'neutral', icon: 'filePen', owner: ['leadership', 'finance'], next: 'submitInvoice', moves: { awaiting_approval: 'submitInvoice' } },
    awaiting_approval: { label: 'Waiting approval', tone: 'info', icon: 'shieldCheck', owner: ['founder'], next: 'issueInvoice', moves: { issued: 'issueInvoice', draft: 'sendBack' } },
    issued: { label: 'Issued', tone: 'info', icon: 'send', owner: ['client'], next: 'recordPayment', moves: { part_paid: 'recordPayment', paid: 'recordPayment', void: 'voidInvoice' }, late: { label: 'Overdue', owner: 'account', next: 'chasePayment' } },
    part_paid: { label: 'Part paid', tone: 'info', icon: 'circleDashed', owner: ['account'], next: 'chasePayment', moves: { paid: 'recordPayment', void: 'voidInvoice' }, late: { label: 'Overdue', owner: 'account', next: 'chasePayment' } },
    paid: { label: 'Paid', tone: 'good', icon: 'circleCheck', owner: ['nobody'], next: null, moves: {  }, end: true },
    void: { label: 'Void', tone: 'neutral', icon: 'ban', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { draft: 'draft', awaiting_approval: 'awaiting_approval', issued: 'issued', part_paid: 'part_paid', paid: 'paid', void: 'void', unpaid: 'issued', partial: 'part_paid', overdue: 'issued', voided: 'void' },
})
