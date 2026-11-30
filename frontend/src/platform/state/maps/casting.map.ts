import { defineStates } from '../define'

/** open_calls.status, the launch submission, seats filled, whether the day-before check went, the event date */
export const casting = defineStates({
  entity: 'casting',
  order: ['draft', 'awaiting_approval', 'live', 'filled', 'asked', 'event_day', 'closed'],
  states: {
    draft: { label: 'Draft', tone: 'neutral', icon: 'filePen', owner: ['talent'], next: 'launch', moves: { live: 'launch' } },
    awaiting_approval: { label: 'Waiting approval', tone: 'info', icon: 'shieldCheck', owner: ['founder'], next: 'approve', moves: { live: 'approve', draft: 'sendBack' } },
    live: { label: 'Live', tone: 'good', icon: 'radio', owner: ['talent'], next: 'pickReplies', moves: { closed: 'closeCasting' } },
    filled: { label: 'Seats filled', tone: 'info', icon: 'users', owner: ['talent'], next: 'dayBefore', moves: { closed: 'closeCasting' } },
    asked: { label: 'Asked for tomorrow', tone: 'info', icon: 'calendarCheck', owner: ['creator'], next: null, moves: { closed: 'closeCasting' } },
    event_day: { label: 'Live day', tone: 'info', icon: 'calendarCheck2', owner: ['duty'], next: 'runDay', moves: { closed: 'closeCasting' } },
    closed: { label: 'Closed', tone: 'neutral', icon: 'lock', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { draft: 'draft', awaiting_approval: 'awaiting_approval', live: 'live', filled: 'filled', asked: 'asked', event_day: 'event_day', closed: 'closed' },
})
