import { defineStates } from '../define'

/** the client record */
export const client = defineStates({
  entity: 'client',
  order: ['prospect', 'active', 'paused', 'dormant'],
  states: {
    prospect: { label: 'Prospect', tone: 'neutral', icon: 'sparkle', owner: ['sales'], next: 'makeClient', moves: { active: 'makeClient' } },
    active: { label: 'Active', tone: 'good', icon: 'building2', owner: ['account'], next: null, moves: {  }, quiet: true },
    paused: { label: 'Paused', tone: 'warn', icon: 'circlePause', owner: ['leadership'], next: null, moves: {  } },
    dormant: { label: 'Dormant', tone: 'neutral', icon: 'clock', owner: ['sales'], next: 'followUp', moves: {  } },
  },
  from: { prospect: 'prospect', active: 'active', paused: 'paused', dormant: 'dormant' },
})
