import { defineStates } from '../define'

/** Live day: the server's reading of seat, booking, visit and the clock. A client never reads who is late or out */
export const liveDay = defineStates({
  entity: 'live_day',
  brand: true,
  computed: true,
  order: ['confirmed', 'on_the_way', 'arrived', 'late', 'out'],
  states: {
    confirmed: { label: 'Confirmed', brand: 'Confirmed', tone: 'neutral', icon: 'userCheck', owner: ['creator'], next: 'markArrived', moves: { on_the_way: 'markOnTheWay', arrived: 'markArrived', out: ['recordCancel', 'markNoShow'] } },
    on_the_way: { label: 'On the way', brand: 'On the way', tone: 'info', icon: 'truck', owner: ['creator'], next: 'markArrived', moves: { arrived: 'markArrived', out: ['recordCancel', 'markNoShow'] } },
    arrived: { label: 'Arrived', brand: 'Arrived', tone: 'good', icon: 'mapPin', owner: ['nobody'], next: null, moves: {  }, end: true },
    late: { label: 'Late', brand: 'On the way', tone: 'bad', icon: 'alarmClock', owner: ['duty'], next: 'messageCreator', moves: { on_the_way: 'markOnTheWay', arrived: 'markArrived', out: ['markNoShow', 'recordCancel'] } },
    out: { label: 'Out', brand: null, tone: 'neutral', icon: 'userX', owner: ['duty'], next: 'swapSeat', moves: {  } },
  },
  from: { confirmed: 'confirmed', on_the_way: 'on_the_way', arrived: 'arrived', late: 'late', out: 'out' },
})
