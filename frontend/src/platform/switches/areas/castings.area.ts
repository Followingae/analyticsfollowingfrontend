import { area } from '../rules'

export const castings = area('castings', 'console', {
  ready: false,
  screens: [
    ['/castings', 'creators/castings', 'index', { fallback: '/scout' }],
  ],
})
