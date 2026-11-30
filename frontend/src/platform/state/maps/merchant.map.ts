import { defineStates } from '../define'

/** server field stage of the merchants page */
export const merchant = defineStates({
  entity: 'merchant',
  order: ['invited', 'reminded', 'signed_up', 'in_review', 'approved', 'sent_back', 'live'],
  states: {
    invited: { label: 'Invited', tone: 'neutral', icon: 'mail', owner: ['client'], next: 'remindMerchant', moves: {  } },
    reminded: { label: 'Reminded', tone: 'neutral', icon: 'bell', owner: ['client'], next: 'followUp', moves: {  } },
    signed_up: { label: 'Signed up', tone: 'info', icon: 'userCheck', owner: ['client'], next: 'followUp', moves: {  } },
    in_review: { label: 'Campaign in review', tone: 'info', icon: 'shieldCheck', owner: ['founder'], next: 'approveGoLive', moves: { approved: 'approveGoLive', sent_back: 'sendCampaignBack' } },
    approved: { label: 'Approved, to open', tone: 'info', icon: 'clipboardCheck', owner: ['founder'], next: 'openApp', moves: { live: 'openApp', sent_back: 'sendCampaignBack' } },
    sent_back: { label: 'Sent back', tone: 'warn', icon: 'cornerUpLeft', owner: ['client'], next: 'followUp', moves: {  } },
    live: { label: 'Live', tone: 'good', icon: 'radio', owner: ['nobody'], next: null, moves: {  }, quiet: true },
  },
  from: { invited: 'invited', reminded: 'reminded', signed_up: 'signed_up', in_review: 'in_review', approved: 'approved', sent_back: 'sent_back', live: 'live' },
})
