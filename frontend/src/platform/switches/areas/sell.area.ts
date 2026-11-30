import { area } from '../rules'

export const sell = area('sell', 'console', {
  ready: false,
  screens: [
    ['/sales', 'sell/sales', 'board'],
    ['/clients', 'sell/clients', 'index'],
    ['/clients/:teamId', 'sell/client', 'record'],
    ['/merchants', 'sell/merchants', 'index'],
    ['/proposals', 'sell/proposals', 'index'],
    ['/proposals/create', 'sell/proposal-builder', 'workspace', { frame: 'focus' }],
    ['/proposals/:id', 'sell/proposal', 'record'],
    ['/share', 'sell/sent', 'index'],
  ],
  forwards: [
    ['/brands', '/clients?view=prospects'],
    ['/brands/:teamId', '/clients/:teamId'],
    ['=/staff/clients/:teamId', '/clients/:teamId'],
    ['/partners', '/merchants?view=leads'],
    ['/proposals/:id/approval', '/proposals/:id?tab=approval'],
    ['/proposals/:id/confirm', '/proposals/:id?tab=commercial&confirm=1'],
    ['/proposals/:id/mechanics', '/proposals/:id?tab=mechanics'],
    ['=/admin/proposals/:id', '/proposals/:id', { always: true }],
  ],
})
