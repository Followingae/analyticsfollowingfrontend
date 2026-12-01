import { defineStories } from '@/platform/kit/define'
import { at, NOW } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { TodayCatchUp, TodayGreeting } from './today-greeting'

export default defineStories({
  id: 'domain/today/today-greeting', layer: 'domain', covers: ['03:today-greeting'],
  waived: {
    loading: 'The greeting is drawn from who is signed in, which is known before anything of the page is read.',
  },
  stories: {
    default: { width: 'panel', render: () => <TodayGreeting name="Sara" roleName="Talent" now={NOW} /> },
    'catch-up': { width: 'panel', render: () => <TodayCatchUp since={at(-3, '18:10')} counts={[{ id: 'decisions', count: 3, noun: { one: 'decision', many: 'decisions' }, href: '/work/decisions' }, { id: 'entries', count: 2, noun: { one: 'entry assigned to you', many: 'entries assigned to you' }, href: '/work/log?view=mine' }]} /> },
    away: { width: 'panel', render: () => <TodayGreeting name="Omar" roleName="Account Manager" now={NOW} away={{ cover: 'whoever is on duty' }} /> },
    'long-name': { width: 'panel', render: () => <TodayGreeting name={LONG_NAME} roleName={LONG_NAME} now={NOW} /> },
    arabic: { width: 'panel', render: () => <TodayGreeting name={ARABIC_NAME} roleName="Talent" now={NOW} /> },
    'no-data': { width: 'panel', render: () => <TodayCatchUp since={null} counts={[]} /> },
    'by-role': { width: 'panel', roles: ['founder', 'talent', 'account', 'sales'], render: () => <TodayGreeting name="Sara" roleName="Talent" now={NOW} /> },
  },
})
