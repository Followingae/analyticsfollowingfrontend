import { defineStates } from '../define'

/** partner_leads.status */
export const merchantLead = defineStates({
  entity: 'merchant_lead',
  order: ['new', 'contacted', 'applied', 'approved', 'live', 'lost'],
  states: {
    new: { label: 'New', tone: 'neutral', icon: 'sparkle', owner: ['sales'], next: 'workLead', moves: { contacted: 'workLead', lost: 'workLead' } },
    contacted: { label: 'Contacted', tone: 'info', icon: 'messageCircle', owner: ['sales'], next: 'workLead', moves: { applied: 'workLead', lost: 'workLead' } },
    applied: { label: 'Applied', tone: 'info', icon: 'hand', owner: ['sales'], next: 'workLead', moves: { approved: 'workLead', lost: 'workLead' } },
    approved: { label: 'Approved', tone: 'good', icon: 'circleCheck', owner: ['sales'], next: 'workLead', moves: { live: 'workLead', lost: 'workLead' } },
    live: { label: 'Live', tone: 'good', icon: 'radio', owner: ['nobody'], next: null, moves: { lost: 'workLead' }, end: true },
    lost: { label: 'Lost', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: { new: 'workLead' }, end: true },
  },
  from: { new: 'new', contacted: 'contacted', applied: 'applied', approved: 'approved', live: 'live', lost: 'lost' },
})
