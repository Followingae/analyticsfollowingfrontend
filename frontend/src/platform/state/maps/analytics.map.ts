import { defineStates } from '../define'

/** influencer_database.analytics_status; drawn beside the stage, never as it */
export const analytics = defineStates({
  entity: 'analytics',
  order: ['pending', 'queued', 'processing', 'completed', 'failed', 'skipped', 'unavailable'],
  states: {
    pending: { label: 'Not measured', tone: 'neutral', icon: 'clock', owner: ['system'], next: 'measure', moves: {  } },
    queued: { label: 'Queued', tone: 'info', icon: 'loader', owner: ['system'], next: null, moves: {  } },
    processing: { label: 'Analysing', tone: 'info', icon: 'loader', owner: ['system'], next: null, moves: {  } },
    completed: { label: 'Measured', tone: 'good', icon: 'circleCheck', owner: ['nobody'], next: null, moves: {  }, quiet: true, end: true },
    failed: { label: 'Could not measure', tone: 'warn', icon: 'circleAlert', owner: ['founder'], next: 'measure', moves: {  } },
    skipped: { label: 'Not measured', tone: 'neutral', icon: 'circleSlash', owner: ['founder'], next: 'measure', moves: {  } },
    unavailable: { label: 'Not shown by Instagram', tone: 'neutral', icon: 'circleSlash', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { pending: 'pending', queued: 'queued', processing: 'processing', completed: 'completed', failed: 'failed', skipped: 'skipped', unavailable: 'unavailable' },
})
