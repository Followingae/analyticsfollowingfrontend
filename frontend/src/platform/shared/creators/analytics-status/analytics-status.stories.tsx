import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { AnalyticsStatus } from './analytics-status'

export default defineStories({
  id: 'shared/creators/analytics-status', layer: 'shared', covers: ['03:analytics-status'],
  surfaces: ['review'],
  waived: {
    loading: 'It is itself the sign that something is still being read. It has no skeleton of its own.',
    arabic: 'Its words come from the analytics map, which is written in English.',
  },
  stories: {
    default: { render: () => <AnalyticsStatus state="processing" step="reading" progress={48} /> },
    queued: { render: () => <AnalyticsStatus state="queued" step="queued" progress={null} form="cell" /> },
    measured: { width: 'panel', render: () => <AnalyticsStatus state="completed" step={null} progress={null} form="text" measuredAt={at(-3, '10:00')} onMeasure={() => undefined} /> },
    failed: { render: () => <AnalyticsStatus state="failed" step={null} progress={null} onMeasure={() => undefined} /> },
    'long-name': { render: () => <AnalyticsStatus state="processing" step="finishing" progress={NINE_DIGITS} /> },
    'no-data': { render: () => <AnalyticsStatus state={null} step={null} progress={null} /> },
    phone: { render: () => <AnalyticsStatus state="processing" step="insights" progress={80} form="chip" /> },
  },
})
