import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { BadgeCount } from './badge-count'

export default defineStories({
  id: 'shared/alerts/badge-count', layer: 'shared', covers: ['04:badge-count'],
  waived: {
    loading: 'A count that is not known yet is not drawn, and the icon stands alone.',
    arabic: 'It draws digits, which always run left to right.',
  },
  stories: {
    default: { render: () => <BadgeCount count={3} noun="waiting"><span>Bell</span></BadgeCount> },
    dot: { render: () => <BadgeCount count={1} noun="updates" form="dot"><span>Bell</span></BadgeCount> },
    'long-name': { render: () => <BadgeCount count={NINE_DIGITS} noun="waiting"><span>Inbox</span></BadgeCount> },
    'no-data': { render: () => <BadgeCount count={null} noun="waiting"><span>Log</span></BadgeCount> },
    zero: { render: () => <BadgeCount count={0} noun="waiting"><span>Log</span></BadgeCount> },
    phone: { render: () => <BadgeCount count={12} noun="unread"><span>Inbox</span></BadgeCount> },
  },
})
