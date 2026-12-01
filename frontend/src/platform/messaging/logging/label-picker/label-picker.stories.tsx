import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { label, labelRow, LABELS, never } from '@/platform/kit/fixtures/messaging'
import { LabelPicker } from './label-picker'

const labels = nothing('labels', LABELS)

export default defineStories({
  id: 'messaging/logging/label-picker', layer: 'messaging', covers: ['04:label-picker'],
  stories: {
    default: { render: () => <LabelPicker label="Labels" value={[label(0)]} labels={labels} onChange={() => undefined} /> },
    chip: { render: () => <LabelPicker label="Labels" form="chip" value={[label(0), label(1, { urgent: true })]} labels={labels} onChange={() => undefined} /> },
    'at-the-limit': { render: () => <LabelPicker label="Labels" value={[label(0), label(1), label(2)]} labels={labels} onChange={() => undefined} /> },
    'may-add': { render: () => <LabelPicker label="Labels" value={[]} labels={labels} onChange={() => undefined} onAdd={() => undefined} manageHref="/work/messages?tab=labels" /> },
    blocked: { render: () => <LabelPicker label="Labels" form="chip" value={[label(0)]} labels={labels} onChange={() => undefined} row={{ blocked: { 'log.write': 'Its owner, whoever logged it, the account team or leadership change this.' } }} /> },
    working: { render: () => <LabelPicker label="Labels" form="chip" value={[label(0)]} labels={labels} onChange={() => undefined} working="Saving" /> },
    error: { render: () => <LabelPicker label="Labels" value={[label(0)]} labels={labels} onChange={() => undefined} error="Up to three labels" /> },
    loading: { render: () => <LabelPicker label="Labels" value={[]} labels={never('labels')} onChange={() => undefined} /> },
    'long-name': { render: () => <LabelPicker label="Labels" value={[label(0, { name: 'averylonglabelofaword' })]} labels={nothing('labels-long', { ...LABELS, rows: [labelRow(0, { meaning: LONG_NAME, used_30d: NINE_DIGITS })] })} onChange={() => undefined} /> },
    arabic: { render: () => <LabelPicker label="Labels" value={[]} labels={nothing('labels-arabic', { ...LABELS, rows: [labelRow(0, { meaning: ARABIC_LINE })] })} onChange={() => undefined} /> },
    'no-data': { render: () => <LabelPicker label="Labels" value={[]} labels={nothing('labels-none', { rows: [], open: 0, limit: 20 })} onChange={() => undefined} /> },
  },
})
