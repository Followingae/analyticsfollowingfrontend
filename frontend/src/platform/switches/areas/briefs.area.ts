import { area } from '../rules'

export const briefs = area('briefs', 'brand', {
  ready: false,
  screens: [
    ['=/briefs', 'briefs/list', 'index', { open: true, fallback: '=/campaigns' }],
    ['=/briefs/new', 'briefs/new', 'room', { open: true, frame: 'room', surface: 'brief', fallback: '=/campaigns' }],
    ['=/briefs/:id', 'briefs/one', 'room', { open: true, frame: 'room', surface: 'brief', fallback: '=/campaigns' }],
  ],
})
