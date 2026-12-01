import { defineStories } from '@/platform/kit/define'
import { at, fromNow } from '@/platform/kit/fixtures/clock'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { DueTimeField } from './due-time-field'

export default defineStories({
  id: 'shared/writing/due-time-field', layer: 'shared', covers: ['04:due-time-field'],
  waived: {
    arabic: 'It shows a time, which always runs left to right. The Arabic day words it reads are held by the unit test of lib/due.pure.',
  },
  stories: {
    default: { width: 'panel', render: () => <DueTimeField label="Due" value={at(1, '15:00')} onChange={() => undefined} form="field" /> },
    chip: { render: () => <DueTimeField label="Due" value={fromNow(40)} onChange={() => undefined} form="chip" /> },
    late: { render: () => <DueTimeField label="Due" value={at(-2, '17:00')} form="display" /> },
    paused: { render: () => <DueTimeField label="Due" value={at(2, '11:00')} form="chip" paused onChange={() => undefined} /> },
    past: { width: 'panel', render: () => <DueTimeField label="When it was said" value={at(-1, '18:30')} mode="past" form="field" onChange={() => undefined} /> },
    loading: { render: () => <DueTimeField label="Due" value={at(1, '15:00')} form="chip" working="Saving" onChange={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <DueTimeField label={LONG_NAME} value={at(380, '09:00')} form="field" onChange={() => undefined} error={LONG_NAME} /> },
    'no-data': { width: 'panel', render: () => <DueTimeField label="Due" value={null} onChange={() => undefined} form="field" /> },
    phone: { width: 'panel', render: () => <DueTimeField label="Due" value={at(5, '09:00')} onChange={() => undefined} form="field" urgent /> },
  },
})
