import { defineStates } from '../define'

/** crm_deals.stage; a card moves to a neighbour, to Won or to Lost */
export const deal = defineStates({
  entity: 'deal',
  order: ['new', 'meeting_due', 'meeting_done', 'proposal_due', 'proposal_sent', 'agreement_sent', 'agreement_signed', 'won', 'lost'],
  states: {
    new: { label: 'New', tone: 'neutral', icon: 'sparkle', owner: ['sales'], next: 'bookMeeting', moves: { meeting_due: 'bookMeeting', won: 'winDeal', lost: 'loseDeal' } },
    meeting_due: { label: 'Meeting booked', tone: 'info', icon: 'calendarClock', owner: ['sales'], next: 'holdMeeting', moves: { new: 'moveDeal', meeting_done: 'holdMeeting', won: 'winDeal', lost: 'loseDeal' } },
    meeting_done: { label: 'Met', tone: 'info', icon: 'users', owner: ['sales'], next: 'askBrief', moves: { meeting_due: 'moveDeal', proposal_due: 'askBrief', won: 'winDeal', lost: 'loseDeal' } },
    proposal_due: { label: 'Proposal due', tone: 'info', icon: 'filePen', owner: ['talent', 'sales'], next: 'buildProposal', moves: { meeting_done: 'moveDeal', proposal_sent: 'moveDeal', won: 'winDeal', lost: 'loseDeal' } },
    proposal_sent: { label: 'Proposal sent', tone: 'info', icon: 'send', owner: ['client', 'sales'], next: 'followUp', moves: { proposal_due: 'moveDeal', agreement_sent: 'moveDeal', won: 'winDeal', lost: 'loseDeal' }, limit: [3,7] },
    agreement_sent: { label: 'Agreement sent', tone: 'info', icon: 'fileSignature', owner: ['client', 'sales'], next: 'followUp', moves: { proposal_sent: 'moveDeal', agreement_signed: 'moveDeal', won: 'winDeal', lost: 'loseDeal' } },
    agreement_signed: { label: 'Signed', tone: 'good', icon: 'handshake', owner: ['account'], next: 'openCampaign', moves: { agreement_sent: 'moveDeal', won: 'winDeal', lost: 'loseDeal' } },
    won: { label: 'Won', tone: 'good', icon: 'trophy', owner: ['finance', 'leadership'], next: 'collect', moves: { agreement_signed: 'moveDeal' } },
    lost: { label: 'Lost', tone: 'neutral', icon: 'circleMinus', owner: ['sales'], next: 'logReason', moves: { new: 'moveDeal' }, end: true },
  },
  from: { new: 'new', meeting_due: 'meeting_due', meeting_done: 'meeting_done', proposal_due: 'proposal_due', proposal_sent: 'proposal_sent', agreement_sent: 'agreement_sent', agreement_signed: 'agreement_signed', won: 'won', lost: 'lost' },
})
