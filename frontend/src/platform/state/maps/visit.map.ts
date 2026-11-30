import { defineStates } from '../define'

/** the visit record; derived by the server from the participant and the booking */
export const visit = defineStates({
  entity: 'visit',
  brand: true,
  order: ['not_booked', 'booked', 'visit_day', 'checked_in', 'recorded', 'missed', 'venue_reported', 'released'],
  states: {
    not_booked: { label: 'Not booked', brand: 'Choosing a time', tone: 'neutral', icon: 'calendarPlus', owner: ['creator'], next: 'bookTime', moves: { booked: 'bookTime' } },
    booked: { label: 'Booked', brand: 'Visiting', tone: 'info', icon: 'calendarClock', owner: ['creator'], next: 'offerTime', moves: { recorded: 'recordVisit', missed: 'markNoShow' } },
    visit_day: { label: 'Today', brand: 'Visiting today', tone: 'info', icon: 'calendarCheck', owner: ['creator'], next: 'recordVisit', moves: { recorded: 'recordVisit', missed: 'markNoShow' } },
    checked_in: { label: 'Checked in', brand: 'Checked in', tone: 'good', icon: 'mapPin', owner: ['venue'], next: 'recordVisit', moves: { recorded: 'recordVisit' } },
    recorded: { label: 'Visit recorded', brand: 'Visit recorded', tone: 'good', icon: 'circleCheck', owner: ['creator'], next: null, moves: {  } },
    missed: { label: 'Missed', brand: 'Choosing a new time', tone: 'warn', icon: 'calendarX', owner: ['creator'], next: 'offerTime', moves: { booked: 'offerTime', released: 'releaseVisit' } },
    venue_reported: { label: 'Venue reported', brand: 'You reported a problem', tone: 'bad', icon: 'store', owner: ['founder'], next: 'decideReport', moves: { recorded: 'decideReport', missed: 'decideReport' } },
    released: { label: 'Released', brand: 'No longer visiting', tone: 'neutral', icon: 'userMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { not_booked: 'not_booked', booked: 'booked', visit_day: 'visit_day', checked_in: 'checked_in', recorded: 'recorded', missed: 'missed', venue_reported: 'venue_reported', released: 'released' },
})
