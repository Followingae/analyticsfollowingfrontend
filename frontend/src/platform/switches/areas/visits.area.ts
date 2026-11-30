import { area } from '../rules'

export const visits = area('visits', 'public', {
  ready: false,
  screens: [
    ['=/visit/:token', 'visits/report', 'document', { open: true, fallback: '=/' }],
  ],
})
