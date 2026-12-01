import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME } from '@/platform/kit/fixtures/core'
import { record, TAGGED } from '@/platform/kit/fixtures/messaging'
import { RecordPicker } from './record-picker'

export default defineStories({
  id: 'messaging/logging/record-picker', layer: 'messaging', covers: ['04:record-picker'],
  waived: {
    loading: 'At rest it draws what it was given. While it searches its rows keep their place, so there is nothing to stand in for them.',
  },
  stories: {
    default: { render: () => <RecordPicker label="Records" kinds={TAGGED} client={BRAND_CO} value={[record('creator', 'Sara Haddad')]} onChange={() => undefined} /> },
    inline: { width: 'panel', render: () => <RecordPicker label="Records" form="inline" kinds={TAGGED} text="sum" onChoose={() => undefined} onLabel={() => undefined} onDismiss={() => undefined} /> },
    blocked: { render: () => <RecordPicker label="Records" kinds={TAGGED} value={[record('booking', 'Summer Launch booking')]} onChange={() => undefined} blocked="Its owner, whoever logged it, the account team or leadership change this." /> },
    working: { render: () => <RecordPicker label="Records" kinds={TAGGED} value={[]} onChange={() => undefined} working="Saving" /> },
    'long-name': { render: () => <RecordPicker label="Records" kinds={TAGGED} value={[record('proposal', LONG_NAME)]} onChange={() => undefined} /> },
    arabic: { render: () => <RecordPicker label="Records" kinds={TAGGED} value={[record('creator', ARABIC_NAME)]} onChange={() => undefined} /> },
    'no-data': { render: () => <RecordPicker label="Records" kinds={TAGGED} value={[]} onChange={() => undefined} /> },
  },
})
