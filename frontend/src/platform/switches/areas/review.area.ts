import { area } from '../rules'

export const review = area('review', 'brand', {
  ready: false,
  screens: [
    ['=/review', 'review/queue', 'index', { open: true, fallback: '=/dashboard' }],
    ['=/review/:item', 'review/item', 'room', { open: true, frame: 'room', fallback: '=/dashboard' }],
    ['=/campaigns/:id([0-9a-f-]{36})/review', 'review/campaign', 'index', { open: true, fallback: '=/campaigns/:id/content' }],
    ['=/campaigns/fa/:id([0-9a-f-]{36})/review', 'review/campaign', 'index', { open: true, fallback: '=/campaigns/fa/:id' }],
    ['=/merchant/review', 'review/merchant', 'index', { open: true, fallback: '=/dashboard' }],
    ['=/merchant/review/:item', 'review/merchant-item', 'room', { open: true, frame: 'room', fallback: '=/dashboard' }],
  ],
  forwards: [
    ['=/campaigns/:id([0-9a-f-]{36})/content', '=/campaigns/:id/review'],
  ],
})
