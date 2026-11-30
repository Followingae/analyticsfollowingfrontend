import { area } from '../rules'

export const today = area('today', 'console', {
  ready: false,
  screens: [
    ['/today', 'today/today', 'home'],
    ['/guide', 'guide/guide', 'document'],
    ['/manual', 'guide/manual', 'document'],
  ],
  forwards: [
    ['=/staff', '/today'],
  ],
})
