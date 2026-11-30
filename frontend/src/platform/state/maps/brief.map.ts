import { defineStates } from '../define'

/** brand_briefs.status. The stored word "sent" means our link was sent, so it is Draft here */
export const brief = defineStates({
  entity: 'brief',
  brand: true,
  order: ['draft', 'brief_sent', 'received', 'sourcing', 'proposal_sent', 'withdrawn'],
  states: {
    draft: { label: 'Not sent yet', brand: 'Draft', tone: 'neutral', icon: 'filePen', owner: ['client'], next: 'continueBrief', moves: { brief_sent: 'sendBrief', withdrawn: 'withdrawBrief' } },
    brief_sent: { label: 'New brief', brand: 'Sent', tone: 'info', icon: 'send', owner: ['account'], next: 'takeBrief', moves: { received: 'takeBrief', withdrawn: 'withdrawBrief' }, limit: [1,2] },
    received: { label: 'Taken', brand: 'Received', tone: 'info', icon: 'inbox', owner: ['founder', 'account'], next: 'startSourcing', moves: { sourcing: 'startSourcing', withdrawn: 'withdrawBrief' } },
    sourcing: { label: 'Sourcing', brand: 'Proposal on the way', tone: 'info', icon: 'search', owner: ['talent'], next: 'buildProposal', moves: {  } },
    proposal_sent: { label: 'Proposal sent', brand: 'Proposal sent', tone: 'good', icon: 'fileCheck', owner: ['client'], next: 'chooseCreators', moves: {  } },
    withdrawn: { label: 'Withdrawn by the client', brand: 'Withdrawn', tone: 'neutral', icon: 'undo2', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { draft: 'draft', brief_sent: 'brief_sent', received: 'received', sourcing: 'sourcing', proposal_sent: 'proposal_sent', withdrawn: 'withdrawn', sent: 'draft', opened: 'draft', in_progress: 'draft', submitted: 'brief_sent' },
})
