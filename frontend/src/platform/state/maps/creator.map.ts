import { defineStates } from '../define'

/** the person record's stage; influencer_database.status until it is sent */
export const creator = defineStates({
  entity: 'creator',
  order: ['contact_only', 'found', 'light_check', 'waiting_review', 'to_price', 'ready', 'booked_before', 'paused', 'off_lists', 'not_taken'],
  states: {
    contact_only: { label: 'Contact only', tone: 'neutral', icon: 'phone', owner: ['talent'], next: 'addHandle', moves: {  } },
    found: { label: 'Found', tone: 'neutral', icon: 'search', owner: ['system'], next: null, moves: {  } },
    light_check: { label: 'Light check', tone: 'neutral', icon: 'scanSearch', owner: ['founder'], next: 'measure', moves: {  } },
    waiting_review: { label: 'Waiting review', tone: 'info', icon: 'inbox', owner: ['talent'], next: 'getCost', moves: { to_price: 'getCost', not_taken: 'notTaken', off_lists: 'takeOff' } },
    to_price: { label: 'To price', tone: 'warn', icon: 'tag', owner: ['founder', 'talent'], next: 'setSell', moves: { ready: ['setSell', 'makeReady'], off_lists: 'takeOff' } },
    ready: { label: 'Ready', tone: 'good', icon: 'badgeCheck', owner: ['sales', 'talent'], next: 'addToProposal', moves: { paused: 'pauseCreator', off_lists: 'takeOff' }, quiet: true },
    booked_before: { label: 'Booked before', tone: 'good', icon: 'repeat', owner: ['sales', 'talent'], next: 'addToProposal', moves: { paused: 'pauseCreator', off_lists: 'takeOff' } },
    paused: { label: 'Paused', tone: 'warn', icon: 'circlePause', owner: ['founder'], next: 'liftPause', moves: { ready: 'liftPause' } },
    off_lists: { label: 'Off lists', tone: 'bad', icon: 'ban', owner: ['founder'], next: 'liftPause', moves: { ready: 'liftPause' } },
    not_taken: { label: 'Not taken', tone: 'neutral', icon: 'circleSlash', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { contact_only: 'contact_only', found: 'found', light_check: 'light_check', waiting_review: 'waiting_review', to_price: 'to_price', ready: 'ready', booked_before: 'booked_before', paused: 'paused', off_lists: 'off_lists', not_taken: 'not_taken', active: 'ready', inactive: 'to_price', pending_review: 'waiting_review', pending: 'waiting_review', blacklisted: 'off_lists', rejected: 'not_taken' },
})
