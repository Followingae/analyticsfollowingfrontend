import { area } from '../rules'

export const inbox = area('inbox', 'console', {
  ready: false,
  screens: [
    ['/inbox', 'inbox/inbox', 'inbox', { query: 'view', fallback: '/desk' }],
    ['/inbox/c/:id', 'inbox/inbox', 'inbox', { fallback: '/desk' }],
    ['/calendar', 'calendar/calendar', 'calendar', { fallback: '/today' }],
  ],
  forwards: [
    ['/desk', '/inbox?view=desk'],
  ],
})
