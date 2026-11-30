import { defineStates } from '../define'

/** server field phase; campaigns.status until it is sent */
export const campaign = defineStates({
  entity: 'campaign',
  brand: true,
  order: ['setting_up', 'booking', 'delivering', 'reporting', 'closed', 'paused', 'cancelled'],
  states: {
    setting_up: { label: 'Setting up', brand: 'Being set up', tone: 'neutral', icon: 'settings2', owner: ['talent'], next: 'bookCreators', moves: { booking: 'moveCampaign', paused: 'pauseCampaign' } },
    booking: { label: 'Booking', brand: 'Booking creators', tone: 'info', icon: 'calendarClock', owner: ['talent'], next: 'sendGuides', moves: { delivering: 'sendGuides', paused: 'pauseCampaign' } },
    delivering: { label: 'In delivery', brand: 'Running', tone: 'info', icon: 'megaphone', owner: ['account'], next: 'reviewContent', moves: { reporting: 'moveCampaign', paused: 'pauseCampaign' } },
    reporting: { label: 'Reporting', brand: 'Results', tone: 'good', icon: 'chartColumn', owner: ['account'], next: 'releaseResults', moves: { closed: 'closeCampaign', paused: 'pauseCampaign' } },
    closed: { label: 'Closed', brand: 'Finished', tone: 'neutral', icon: 'lock', owner: ['nobody'], next: null, moves: { reporting: 'moveCampaign' }, end: true },
    paused: { label: 'Paused', brand: 'Paused', tone: 'warn', icon: 'circlePause', owner: ['founder'], next: 'resumeCampaign', moves: { delivering: 'resumeCampaign' } },
    cancelled: { label: 'Cancelled', brand: 'Cancelled', tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { setting_up: 'setting_up', booking: 'booking', delivering: 'delivering', reporting: 'reporting', closed: 'closed', paused: 'paused', cancelled: 'cancelled', draft: 'setting_up', in_review: 'setting_up', active: 'delivering', completed: 'closed', archived: 'closed' },
})
