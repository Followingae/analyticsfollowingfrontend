import { area } from '../rules'

export const log = area('log', 'console', {
  ready: false,
  screens: [
    ['/log', 'log/log', 'index', { fallback: '/requests' }],
    ['/log/overdue', 'log/overdue', 'chase', { fallback: '/requests' }],
    ['/log/:number', 'log/entry', 'record', { fallback: '/requests?id=:number' }],
    ['/briefs', 'log/briefs', 'index'],
    ['/briefs/:id', 'log/brief', 'record'],
  ],
  forwards: [
    ['/requests', '/log'],
  ],
})
