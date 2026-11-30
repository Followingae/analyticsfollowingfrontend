import { defineStates } from '../define'

/** fa_agent_threads.status; read by AgentStatus */
export const agentThread = defineStates({
  entity: 'agent_thread',
  order: ['queued', 'sending', 'sent', 'confirmed', 'wavering', 'declined', 'reschedule', 'no_reply', 'visited', 'closed', 'failed', 'cancelled', 'checking'],
  states: {
    queued: { label: 'Queued', tone: 'neutral', icon: 'clock', owner: ['campaign_manager'], next: null, moves: {  } },
    sending: { label: 'Sending', tone: 'info', icon: 'loader', owner: ['campaign_manager'], next: null, moves: {  } },
    sent: { label: 'Asked', tone: 'info', icon: 'send', owner: ['creator'], next: 'takeOver', moves: {  } },
    confirmed: { label: 'Confirmed', tone: 'good', icon: 'userCheck', owner: ['creator'], next: 'takeOver', moves: {  } },
    wavering: { label: 'Unsure', tone: 'warn', icon: 'circleQuestionMark', owner: ['talent'], next: 'takeOver', moves: {  } },
    declined: { label: "Can't make it", tone: 'warn', icon: 'userMinus', owner: ['talent'], next: 'takeOver', moves: {  } },
    reschedule: { label: 'Wants another time', tone: 'warn', icon: 'calendarClock', owner: ['talent'], next: 'takeOver', moves: {  } },
    no_reply: { label: 'No reply', tone: 'warn', icon: 'hourglass', owner: ['talent'], next: 'takeOver', moves: {  } },
    visited: { label: 'Visited', tone: 'good', icon: 'mapPin', owner: ['nobody'], next: null, moves: {  }, end: true },
    closed: { label: 'Closed', tone: 'neutral', icon: 'lock', owner: ['nobody'], next: null, moves: {  }, end: true },
    failed: { label: 'Not delivered', tone: 'bad', icon: 'circleAlert', owner: ['talent'], next: 'takeOver', moves: {  } },
    cancelled: { label: 'Cancelled', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
    checking: { label: 'Checking', tone: 'info', icon: 'loader', owner: ['campaign_manager'], next: null, moves: {  } },
  },
  from: { queued: 'queued', sending: 'sending', sent: 'sent', confirmed: 'confirmed', wavering: 'wavering', declined: 'declined', reschedule: 'reschedule', no_reply: 'no_reply', visited: 'visited', closed: 'closed', failed: 'failed', cancelled: 'cancelled', checking: 'checking' },
})
