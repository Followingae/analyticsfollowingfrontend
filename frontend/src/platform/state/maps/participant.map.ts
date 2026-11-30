import { defineStates } from '../define'

/** fa_campaign_participants.status; visited from the visit record. What comes after Approved depends on how it is fulfilled, so the row says it */
export const participant = defineStates({
  entity: 'participant',
  brand: true,
  order: ['applied', 'approved', 'visited', 'completed', 'not_selected', 'released', 'withdrew'],
  states: {
    applied: { label: 'Applied', brand: 'Applied', tone: 'info', icon: 'hand', owner: ['client', 'founder'], next: 'approveApplicant', moves: { approved: 'approveApplicant', not_selected: 'declineApplicant' }, limit: [20,28] },
    approved: { label: 'Approved', brand: 'Confirmed', tone: 'info', icon: 'userCheck', owner: ['creator', 'campaign_manager'], next: null, moves: { visited: 'recordVisit', completed: ['verifyProof', 'releaseProof'], released: 'releaseVisit' } },
    visited: { label: 'Visited', brand: 'Visited', tone: 'info', icon: 'mapPin', owner: ['creator'], next: null, moves: { completed: ['verifyProof', 'releaseProof'], released: 'releaseVisit' } },
    completed: { label: 'Completed', brand: 'Completed', tone: 'good', icon: 'circleCheck', owner: ['founder'], next: 'pay', moves: {  }, end: true },
    not_selected: { label: 'Not selected', brand: 'Not this time', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
    released: { label: 'Released', brand: 'No longer on it', tone: 'neutral', icon: 'userMinus', owner: ['nobody'], next: null, moves: { approved: 'restoreSpot' }, end: true },
    withdrew: { label: 'Withdrew', brand: 'Withdrew', tone: 'neutral', icon: 'userMinus', owner: ['nobody'], next: null, moves: { approved: 'restoreSpot' }, end: true },
  },
  from: { applied: 'applied', approved: 'approved', visited: 'visited', completed: 'completed', not_selected: 'not_selected', released: 'released', withdrew: 'withdrew', pending_brand_approval: 'applied', accepted: 'approved', active: 'approved', brand_rejected: 'not_selected', cancelled: 'released', declined_by_creator: 'withdrew' },
})
