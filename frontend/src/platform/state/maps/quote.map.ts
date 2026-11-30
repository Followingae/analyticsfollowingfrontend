import { defineStates } from '../define'

/** merchant_quote_requests.status */
export const quote = defineStates({
  entity: 'quote',
  order: ['new', 'quoted', 'won', 'lost'],
  states: {
    new: { label: 'New', tone: 'info', icon: 'sparkle', owner: ['sales'], next: 'sendQuote', moves: { quoted: 'sendQuote' } },
    quoted: { label: 'Quoted', tone: 'info', icon: 'receiptText', owner: ['client', 'sales'], next: 'followUp', moves: { won: 'closeQuote', lost: 'closeQuote' } },
    won: { label: 'Won', tone: 'good', icon: 'trophy', owner: ['nobody'], next: null, moves: {  }, end: true },
    lost: { label: 'Lost', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { new: 'new', quoted: 'quoted', won: 'won', lost: 'lost' },
})
