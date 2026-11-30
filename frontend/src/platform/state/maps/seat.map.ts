import { defineStates } from '../define'

/** open_call_conversations.state, then the commitment */
export const seat = defineStates({
  entity: 'seat',
  order: ['replied', 'unsure', 'committed', 'standby', 'confirmed', 'arrived', 'cancelled', 'no_show', 'said_no'],
  states: {
    replied: { label: 'Replied', tone: 'info', icon: 'messageCircle', owner: ['scout'], next: null, moves: { unsure: 'takeOver', committed: 'pickSeat' } },
    unsure: { label: 'Unsure', tone: 'warn', icon: 'circleQuestionMark', owner: ['talent'], next: 'takeOver', moves: { committed: 'pickSeat' } },
    committed: { label: 'Committed', tone: 'good', icon: 'handshake', owner: ['talent'], next: 'confirmSeat', moves: { confirmed: 'confirmSeat', standby: 'makeStandby' } },
    standby: { label: 'Standby', tone: 'neutral', icon: 'armchair', owner: ['talent'], next: 'offerSeat', moves: { confirmed: 'offerSeat' } },
    confirmed: { label: 'Confirmed', tone: 'good', icon: 'userCheck', owner: ['creator'], next: 'markArrived', moves: { arrived: 'markArrived', standby: 'makeStandby', cancelled: 'recordCancel', no_show: 'markNoShow' } },
    arrived: { label: 'Arrived', tone: 'good', icon: 'mapPin', owner: ['nobody'], next: null, moves: {  }, end: true },
    cancelled: { label: 'Cancelled', tone: 'warn', icon: 'userMinus', owner: ['talent'], next: 'offerSeat', moves: {  }, end: true },
    no_show: { label: 'No-show', tone: 'bad', icon: 'userX', owner: ['founder'], next: 'confirmConsequence', moves: {  }, end: true },
    said_no: { label: 'Said no', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { replied: 'replied', unsure: 'unsure', committed: 'committed', standby: 'standby', confirmed: 'confirmed', arrived: 'arrived', cancelled: 'cancelled', no_show: 'no_show', said_no: 'said_no', collecting: 'replied', countered: 'replied', handover: 'unsure', human: 'unsure', done: 'committed', declined: 'said_no', closed: 'said_no' },
})
