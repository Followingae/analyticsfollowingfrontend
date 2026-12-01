import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { broken, entry, entryLink, record, teammate, todayLog, todayLogProps } from '@/platform/kit/fixtures/messaging'
import type { TodayLog, TodayLogCount } from './today-log-block.types'
import { TodayLogBlock, TodayLogBlockSkeleton } from './today-log-block'

const block = (o: Partial<TodayLog> = {}, count: TodayLogCount = 'overdue') => <TodayLogBlock {...todayLogProps()} count={count} today={nothing(`today-log-${count}-${JSON.stringify(o).length}`, todayLog(o))} />

export default defineStories({
  id: 'messaging/log/today-log-block', layer: 'messaging', covers: ['04:today-log-block'],
  surfaces: ['review'],
  do: ['Replaces the request counts and rows of the old team home.'],
  dont: ['Never draw an amount in it, and never give it rows of your own: it is fed by its own read only.'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => block({ overdue_team: null }) },
    leadership: { width: 'panel', roles: ['founder'], render: () => block({ overdue_team: 6, overdue_team_oldest_at: at(-3, '12:00') }) },
    'due-today': { width: 'panel', roles: ['talent'], render: () => block({ overdue_team: null }, 'due_today') },
    logger: { width: 'panel', roles: ['account'], render: () => block({ overdue_team: null, changed: [{ entry: entryLink(0, { state: 'done' }), to: 'done', at: at(0, '11:00'), by: teammate(2) }] }, 'new_to_me') },
    clear: { width: 'panel', roles: ['talent'], render: () => block({ overdue: 0, due_today: 0, new_to_me: 0, overdue_team: null, overdue_rows: [], due_rows: [], new_rows: [], changed: [] }) },
    loading: { width: 'panel', render: () => <TodayLogBlockSkeleton /> },
    failed: { width: 'panel', roles: ['talent'], render: () => <TodayLogBlock {...todayLogProps()} today={broken('today-log-failed')} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => block({ overdue: NINE_DIGITS, due_today: NINE_DIGITS, overdue_rows: [entry(0, { title: LONG_NAME })] }) },
    arabic: { width: 'panel', roles: ['founder'], render: () => block({ overdue_rows: [entry(0, { title: ARABIC_LINE, client: record('client', ARABIC_NAME) })] }) },
    'no-data': { width: 'panel', roles: ['founder'], render: () => block({ overdue_team: null, overdue_team_oldest_at: null, next: null, changed: [], overdue_rows: [entry(0, { owner: null, due_at: null, campaign: null })] }) },
  },
})
