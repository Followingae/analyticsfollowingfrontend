import { defineStories } from '@/platform/kit/define'
import { NOW } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, failed, loading, LONG_NAME, NINE_DIGITS, ready, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { listState, LOG_FILTERS, LOG_PRESETS, LOG_VIEWS } from '@/platform/kit/fixtures/messaging'
import type { LogViews } from './log-filters.types'
import { LogFilters, LogFiltersSkeleton } from './log-filters'

export default defineStories({
  id: 'messaging/log/log-filters', layer: 'messaging', covers: ['04:log-filters'],
  do: ['Replaces the switch that showed finished requests and the counts over the old list.'],
  stories: {
    default: { width: 'fill', render: () => <LogFilters state={listState()} views={ready(LOG_VIEWS)} filters={LOG_FILTERS} presets={LOG_PRESETS} rows={7} /> },
    changed: { width: 'fill', render: () => <LogFilters state={listState({ dirty: true, filtered: true })} views={ready(LOG_VIEWS)} filters={LOG_FILTERS} presets={LOG_PRESETS} rows={2} /> },
    clear: { width: 'fill', render: () => <LogFilters state={listState()} views={ready({ ...LOG_VIEWS, my: 0 })} filters={LOG_FILTERS} rows={0} clear={{ line: 'Nothing open on you.', checkedAt: NOW }} /> },
    record: { width: 'panel', render: () => <LogFilters form="record" state={listState()} views={ready(LOG_VIEWS)} filters={LOG_FILTERS} chips={[{ ref: null, open: 4, live: true }, { ref: SUMMER_LAUNCH, open: 3, live: true }]} onChip={() => undefined} rows={7} /> },
    loading: { width: 'fill', render: () => <LogFilters state={listState()} views={loading<LogViews>()} filters={LOG_FILTERS} rows={null} /> },
    skeleton: { width: 'fill', render: () => <LogFiltersSkeleton /> },
    failed: { width: 'fill', render: () => <LogFilters state={listState()} views={failed<LogViews>()} filters={LOG_FILTERS} rows={null} clear={{ line: 'Nothing open on you.', checkedAt: null }} /> },
    'long-name': { width: 'fill', render: () => <LogFilters state={listState({ views: [{ id: 'own', label: LONG_NAME, count: NINE_DIGITS, own: true }] })} views={ready({ ...LOG_VIEWS, my: NINE_DIGITS })} filters={LOG_FILTERS} rows={7} /> },
    arabic: { width: 'fill', render: () => <LogFilters state={listState({ views: [{ id: 'own', label: ARABIC_NAME, own: true }] })} views={ready(LOG_VIEWS)} filters={LOG_FILTERS} rows={7} /> },
    'no-data': { width: 'fill', render: () => <LogFilters state={listState({ views: [] })} views={ready({ ...LOG_VIEWS, open: null, next: null, labels: [], clients: [] })} filters={[]} rows={0} /> },
  },
})
