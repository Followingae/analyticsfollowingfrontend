import { defineStates } from '../define'

/** campaign_creators.stage. Content approved is the review item's: the client's answer moves it, never a hand */
export const booking = defineStates({
  entity: 'booking',
  order: ['enrolled', 'rate_agreed', 'contracted', 'briefed', 'content_in', 'content_approved', 'posted', 'paid', 'dropped'],
  states: {
    enrolled: { label: 'Enrolled', tone: 'neutral', icon: 'userPlus', owner: ['talent'], next: 'confirmRate', moves: { rate_agreed: 'confirmRate', dropped: 'releaseBooking' }, limit: [4,8] },
    rate_agreed: { label: 'Rate agreed', tone: 'neutral', icon: 'handshake', owner: ['talent'], next: 'fileAgreement', moves: { contracted: 'fileAgreement', enrolled: 'stepBack', dropped: 'releaseBooking' }, limit: [4,8] },
    contracted: { label: 'Agreement on file', tone: 'neutral', icon: 'fileSignature', owner: ['talent'], next: 'sendGuide', moves: { briefed: ['sendGuide', 'copyForWhatsApp'], rate_agreed: 'stepBack', dropped: 'releaseBooking' }, limit: [3,6] },
    briefed: { label: 'Guide sent', tone: 'neutral', icon: 'send', owner: ['creator', 'talent'], next: 'chaseContent', moves: { content_in: 'addContent', contracted: 'stepBack', dropped: 'releaseBooking' } },
    content_in: { label: 'Content in', tone: 'info', icon: 'imageUp', owner: ['account'], next: 'reviewContent', moves: { briefed: 'stepBack', dropped: 'releaseBooking' }, limit: [2,4] },
    content_approved: { label: 'Content approved', tone: 'good', icon: 'clipboardCheck', owner: ['account'], next: 'recordPostLink', moves: { posted: 'recordPostLink' }, limit: [3,6] },
    posted: { label: 'Posted', tone: 'good', icon: 'link2', owner: ['founder'], next: 'pay', moves: { paid: 'pay' }, limit: [14,30] },
    paid: { label: 'Paid', tone: 'good', icon: 'wallet', owner: ['nobody'], next: null, moves: {  }, end: true },
    dropped: { label: 'Released', tone: 'neutral', icon: 'userMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { enrolled: 'enrolled', rate_agreed: 'rate_agreed', contracted: 'contracted', briefed: 'briefed', content_in: 'content_in', content_approved: 'content_approved', posted: 'posted', paid: 'paid', dropped: 'dropped' },
})
