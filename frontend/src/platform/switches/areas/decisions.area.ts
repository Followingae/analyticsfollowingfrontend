import { area } from '../rules'

export const decisions = area('decisions', 'console', {
  ready: false,
  screens: [
    ['/decisions', 'decisions/decisions', 'decide', { fallback: '/inbox' }],
  ],
  forwards: [
    ['/inbox', '/decisions', { without: 'view' }],
    ['/approvals', '/decisions'],
    ['/operations', '/decisions?kind=operations'],
  ],
})
