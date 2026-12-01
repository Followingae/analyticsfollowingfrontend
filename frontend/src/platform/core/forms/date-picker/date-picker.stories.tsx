import { defineStories } from '@/platform/kit/define'
import { at, dayOf, TODAY } from '@/platform/kit/fixtures/clock'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { DatePicker } from './date-picker'

export default defineStories({
  id: 'core/forms/date-picker', layer: 'core', covers: ['02:date-picker'],
  waived: {
    loading: 'The month it opens with is loaded when it is first opened, and a closed picker shows its day at once.',
    arabic: 'Days and months are written by us.',
  },
  stories: {
    default: { width: 'panel', render: () => <DatePicker label="Posting day" value={dayOf(3)} onChange={() => undefined} min={TODAY} busy={[dayOf(1), dayOf(3)]} presets={[{ label: 'Today', value: TODAY }, { label: 'Tomorrow', value: dayOf(1) }]} /> },
    range: { width: 'panel', render: () => <DatePicker mode="range" label="Period" value={{ from: dayOf(-29), to: TODAY }} onChange={() => undefined} presets={[{ label: 'Last 30 days', value: { from: dayOf(-29), to: TODAY } }]} /> },
    moment: { width: 'panel', render: () => <DatePicker mode="moment" label="Due" value={at(1, '17:00')} onChange={() => undefined} step={15} /> },
    'long-name': { width: 'panel', render: () => <DatePicker label={LONG_NAME} value={dayOf(400)} onChange={() => undefined} placeholder={LONG_NAME} /> },
    'no-data': { width: 'panel', render: () => <DatePicker label="Posting day" value={null} onChange={() => undefined} placeholder="Choose a day" form="inline" /> },
  },
})
