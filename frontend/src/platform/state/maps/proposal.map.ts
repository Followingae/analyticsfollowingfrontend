import { defineStates } from '../define'

/** campaign_proposals.status, 12 values */
export const proposal = defineStates({
  entity: 'proposal',
  brand: true,
  order: ['building', 'draft', 'pending_internal_review', 'internal_changes_requested', 'internally_approved', 'sent', 'in_review', 'more_requested', 'client_confirmed', 'approved', 'rejected', 'agreement'],
  states: {
    building: { label: 'Building', brand: null, tone: 'neutral', icon: 'penLine', owner: ['talent'], next: 'finishBuilding', moves: { draft: 'finishBuilding' } },
    draft: { label: 'Draft', brand: null, tone: 'neutral', icon: 'filePen', owner: ['talent', 'account'], next: 'markReady', moves: { internally_approved: 'markReady', sent: 'sendProposal' } },
    pending_internal_review: { label: 'Waiting approval', brand: null, tone: 'info', icon: 'shieldCheck', owner: ['founder'], next: 'approve', moves: { internally_approved: 'approve', internal_changes_requested: 'sendBack' } },
    internal_changes_requested: { label: 'Sent back', brand: null, tone: 'warn', icon: 'cornerUpLeft', owner: ['account', 'talent'], next: 'markReady', moves: { internally_approved: 'markReady', sent: 'sendProposal' } },
    internally_approved: { label: 'Ready to send', brand: null, tone: 'info', icon: 'fileCheck', owner: ['founder'], next: 'sendProposal', moves: { sent: 'sendProposal' } },
    sent: { label: 'Sent', brand: 'Ready for you', tone: 'info', icon: 'send', owner: ['client', 'account'], next: 'followUp', moves: { client_confirmed: 'confirmForClient', rejected: 'markDeclined' }, limit: [3,7] },
    in_review: { label: 'Client choosing', brand: 'With you', tone: 'info', icon: 'eye', owner: ['client'], next: null, moves: { client_confirmed: 'confirmForClient', rejected: 'markDeclined' } },
    more_requested: { label: 'More requested', brand: 'More on the way', tone: 'warn', icon: 'messageSquarePlus', owner: ['talent'], next: 'addCreators', moves: { sent: 'sendProposal' } },
    client_confirmed: { label: 'Client confirmed', brand: 'Confirmed', tone: 'good', icon: 'userCheck', owner: ['account'], next: 'openCampaign', moves: { approved: 'openCampaign', draft: 'reopenProposal' } },
    approved: { label: 'Approved', brand: 'Confirmed', tone: 'good', icon: 'circleCheck', owner: ['account'], next: 'openCampaign', moves: { draft: 'reopenProposal' } },
    rejected: { label: 'Declined', brand: 'Declined', tone: 'neutral', icon: 'circleX', owner: ['sales'], next: 'logReason', moves: { draft: 'reopenProposal' }, end: true },
    agreement: { label: 'Agreement running', brand: 'Agreement', tone: 'info', icon: 'scrollText', owner: ['account'], next: 'startNext', moves: {  } },
  },
  from: { building: 'building', draft: 'draft', pending_internal_review: 'pending_internal_review', internal_changes_requested: 'internal_changes_requested', internally_approved: 'internally_approved', sent: 'sent', in_review: 'in_review', more_requested: 'more_requested', client_confirmed: 'client_confirmed', approved: 'approved', rejected: 'rejected', agreement: 'agreement' },
})
