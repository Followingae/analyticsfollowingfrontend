import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS, OMAR, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { notice } from '@/platform/kit/fixtures/domain'
import { NotificationItem, NotificationItemSkeleton } from './notification-item'

export default defineStories({
  id: 'shared/alerts/notification-item', layer: 'shared', covers: ['04:notification-item'],
  stories: {
    default: { width: 'panel', render: () => <NotificationItem notice={notice(0)} onOpen={() => undefined} onRead={() => undefined} /> },
    read: { width: 'panel', render: () => <NotificationItem notice={notice(1, { unread: false, actor: null })} onOpen={() => undefined} /> },
    group: { width: 'panel', render: () => <NotificationItem notice={notice(2, { group: [notice(3), notice(4), notice(5)] })} onOpen={() => undefined} /> },
    loading: { width: 'panel', render: () => <NotificationItemSkeleton count={3} /> },
    'long-name': { width: 'panel', render: () => <NotificationItem notice={notice(0, { parts: [OMAR, ` gave you a request on ${LONG_NAME}: ${LONG_NAME} ${NINE_DIGITS}`] })} onOpen={() => undefined} /> },
    arabic: { width: 'panel', render: () => <NotificationItem notice={notice(0, { parts: [{ ...OMAR, name: ARABIC_NAME }, ' mentioned you on ', SUMMER_LAUNCH] })} onOpen={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <NotificationItem notice={notice(0, { kind: 'a_kind_nobody_knows', actor: null, about: null, parts: ['Something changed.'] })} onOpen={() => undefined} /> },
    phone: { width: 'panel', render: () => <NotificationItem notice={notice(1)} form="brand" onOpen={() => undefined} /> },
  },
})
