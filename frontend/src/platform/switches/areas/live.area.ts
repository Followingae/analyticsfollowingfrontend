import { area } from '../rules'

export const live = area('live', 'brand', {
  ready: false,
  screens: [
    ['=/campaigns/:id([0-9a-f-]{36})/live', 'live/client', 'board', { open: true, fallback: '=/campaigns/:id' }],
  ],
})
