import { defineStates } from '../define'

/** campaigns.status of an App Campaign. Approving publishes nothing: opening does, once the checklist is complete */
export const appCampaign = defineStates({
  entity: 'app_campaign',
  brand: true,
  order: ['draft', 'in_review', 'approved', 'live', 'paused', 'closed'],
  states: {
    draft: { label: 'Draft', brand: 'Draft', tone: 'neutral', icon: 'filePen', owner: ['sales', 'talent'], next: 'submitGoLive', moves: { in_review: 'submitGoLive' } },
    in_review: { label: 'Waiting go-live', brand: 'With Following', tone: 'info', icon: 'shieldCheck', owner: ['founder'], next: 'approveGoLive', moves: { approved: 'approveGoLive', draft: 'sendCampaignBack' } },
    approved: { label: 'Approved, to open', brand: 'Approved', tone: 'info', icon: 'clipboardCheck', owner: ['founder'], next: 'openApp', moves: { live: ['openApp', 'openOwnApp'], draft: 'sendCampaignBack' } },
    live: { label: 'Live', brand: 'Live', tone: 'good', icon: 'radio', owner: ['client', 'account'], next: 'decideApplicants', moves: { paused: 'pauseApp', closed: 'closeApp' } },
    paused: { label: 'Paused', brand: 'Paused', tone: 'warn', icon: 'circlePause', owner: ['founder'], next: 'resumeApp', moves: { live: 'resumeApp', closed: 'closeApp' } },
    closed: { label: 'Closed', brand: 'Finished', tone: 'neutral', icon: 'lock', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { draft: 'draft', in_review: 'in_review', approved: 'approved', live: 'live', paused: 'paused', closed: 'closed', active: 'live', completed: 'closed', cancelled: 'closed', archived: 'closed' },
})
