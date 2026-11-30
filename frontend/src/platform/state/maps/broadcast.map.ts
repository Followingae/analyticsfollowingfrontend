import { defineStates } from '../define'

/** whatsapp_broadcasts.status */
export const broadcast = defineStates({
  entity: 'broadcast',
  order: ['draft', 'queued', 'sending', 'sent', 'failed', 'cancelled'],
  states: {
    draft: { label: 'Draft', tone: 'neutral', icon: 'filePen', owner: ['founder'], next: 'sendBroadcast', moves: { queued: 'sendBroadcast' } },
    queued: { label: 'Queued', tone: 'info', icon: 'clock', owner: ['system'], next: null, moves: {  } },
    sending: { label: 'Sending', tone: 'info', icon: 'loader', owner: ['system'], next: null, moves: {  } },
    sent: { label: 'Sent', tone: 'good', icon: 'circleCheck', owner: ['nobody'], next: null, moves: {  }, end: true },
    failed: { label: 'Failed', tone: 'bad', icon: 'circleAlert', owner: ['founder'], next: null, moves: {  } },
    cancelled: { label: 'Cancelled', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { draft: 'draft', queued: 'queued', sending: 'sending', sent: 'sent', failed: 'failed', cancelled: 'cancelled' },
})
