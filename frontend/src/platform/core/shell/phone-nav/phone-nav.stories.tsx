import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import type { PhoneNavItem } from './phone-nav.types'
import { PhoneNav } from './phone-nav'

const ITEMS: readonly PhoneNavItem[] = [
    { id: 'today', label: 'Today', href: '/work/today', icon: 'house', count: null, current: true },
    { id: 'log', label: 'Log', href: '/work/log', icon: 'clipboardList', count: 12, current: false, onHold: () => undefined },
    { id: 'inbox', label: 'Inbox', href: '/work/inbox', icon: 'inbox', count: 3, current: false },
    { id: 'decisions', label: 'Decisions', href: '/work/decisions', icon: 'badgeCheck', count: 0, current: false },
  ]

export default defineStories({
  id: 'core/shell/phone-nav', layer: 'core', covers: ['02:phone-nav'],
  waived: {
    loading: 'The places are fixed and drawn at once. A count pops in when it is known.',
    arabic: 'The names of places are written by us.',
  },
  stories: {
    default: { width: 'panel', render: () => <PhoneNav items={ITEMS} onMore={() => undefined} more={2} /> },
    'long-name': { width: 'panel', render: () => <PhoneNav items={ITEMS.map((i) => ({ ...i, label: LONG_NAME, count: NINE_DIGITS }))} onMore={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <PhoneNav items={ITEMS.map((i) => ({ ...i, count: null }))} onMore={() => undefined} more={null} /> },
  },
})
