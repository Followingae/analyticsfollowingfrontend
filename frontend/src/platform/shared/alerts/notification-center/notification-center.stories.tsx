import { defineStories } from '@/platform/kit/define'
import { NOW } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, listFailed, listOf, LONG_NAME, NINE_DIGITS, OMAR, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { notice, NOTICES } from '@/platform/kit/fixtures/domain'
import type { Notice } from '@/platform/shared/alerts/notification-item'
import { NotificationCenter, NotificationCenterSkeleton } from './notification-center'

export default defineStories({
  id: 'shared/alerts/notification-center', layer: 'shared', covers: ['04:notification-center'],
  stories: {
    default: { width: 'panel', render: () => <NotificationCenter you={listOf(NOTICES)} activity={listOf(NOTICES.slice(0, 2))} tab="you" onTab={() => undefined} onOpen={() => undefined} onRead={() => undefined} onReadAll={() => undefined} prefsHref="/work/account/notifications" doors={[{ label: 'New to me in the Log', href: '/work/log?view=new' }]} checkedAt={NOW} onClose={() => undefined} /> },
    loading: { width: 'panel', render: () => <NotificationCenterSkeleton /> },
    failed: { width: 'panel', render: () => <NotificationCenter you={listFailed<Notice>()} activity={null} tab="you" onTab={() => undefined} onOpen={() => undefined} onRead={() => undefined} onReadAll={() => undefined} prefsHref={null} checkedAt={null} onClose={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <NotificationCenter you={listOf([notice(0, { parts: [OMAR, ` gave you a request on ${LONG_NAME}: ${LONG_NAME}`] })], NINE_DIGITS)} activity={listOf<Notice>([])} tab="you" onTab={() => undefined} onOpen={() => undefined} onRead={() => undefined} onReadAll={() => undefined} prefsHref={null} checkedAt={NOW} onClose={() => undefined} /> },
    arabic: { width: 'panel', render: () => <NotificationCenter you={listOf([notice(0, { parts: [{ ...OMAR, name: ARABIC_NAME }, ' mentioned you on ', SUMMER_LAUNCH] })])} activity={listOf<Notice>([])} tab="you" onTab={() => undefined} onOpen={() => undefined} onRead={() => undefined} onReadAll={() => undefined} prefsHref={null} checkedAt={NOW} onClose={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <NotificationCenter you={listOf<Notice>([])} activity={listOf<Notice>([])} tab="you" onTab={() => undefined} onOpen={() => undefined} onRead={() => undefined} onReadAll={() => undefined} prefsHref={null} checkedAt={NOW} onClose={() => undefined} /> },
    phone: { width: 'panel', render: () => <NotificationCenter form="brand" you={listOf(NOTICES.slice(0, 3))} activity={null} tab="you" onTab={() => undefined} onOpen={() => undefined} onRead={() => undefined} onReadAll={() => undefined} prefsHref={null} offline checkedAt={NOW} onClose={() => undefined} /> },
  },
})
