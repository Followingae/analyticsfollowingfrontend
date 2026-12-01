import { defineStories } from '@/platform/kit/define'
import { dayOf } from '@/platform/kit/fixtures/clock'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { TimePicker } from './time-picker'

export default defineStories({
  id: 'core/forms/time-picker', layer: 'core', covers: ['02:time-picker'],
  waived: {
    loading: 'Its times are computed on the device.',
    arabic: 'Times are Western digits.',
  },
  stories: {
    default: { render: () => <TimePicker label="Visit starts" value="14:30" onChange={() => undefined} day={dayOf(3)} taken={[{ time: '15:00', why: 'Already booked' }]} /> },
    range: { width: 'panel', render: () => <TimePicker mode="range" label="Visit" value={{ from: '17:00', to: '18:30' }} onChange={() => undefined} step={30} min="09:00" max="21:00" /> },
    'long-name': { width: 'panel', render: () => <TimePicker label={LONG_NAME} value="23:45" onChange={() => undefined} /> },
    'no-data': { render: () => <TimePicker label="Visit starts" value={null} onChange={() => undefined} form="inline" /> },
  },
})
