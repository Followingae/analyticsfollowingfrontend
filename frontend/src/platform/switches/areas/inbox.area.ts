import { area } from '../rules'

export const inbox = area('inbox', 'console', {
  ready: false,
  screens: [
    // No fallback: /work/inbox has a page today, which draws itself with or without the query while the area is off.
    ['/inbox', 'inbox/inbox', 'inbox', { query: 'view' }],
    ['/inbox/c/:id', 'inbox/inbox', 'inbox', { fallback: '/desk' }],
    ['/calendar', 'calendar/calendar', 'calendar', { fallback: '/today' }],
  ],
  forwards: [
    ['/desk', '/inbox?view=desk'],
  ],
})
