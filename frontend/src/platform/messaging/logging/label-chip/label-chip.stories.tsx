import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { label } from '@/platform/kit/fixtures/messaging'
import { LabelChip, LabelChips } from './label-chip'

export default defineStories({
  id: 'messaging/logging/label-chip', layer: 'messaging', covers: ['04:label-chip'],
  waived: {
    loading: 'It draws what it was given. The row that reads it draws the skeleton.',
  },
  stories: {
    default: { render: () => <LabelChip label={label(0)} meaning="Waiting on a brief from the client" /> },
    urgent: { render: () => <LabelChip label={label(1, { urgent: true })} meaning="Reaches its owner at any hour" /> },
    pressed: { render: () => <LabelChip label={label(0)} onPress={() => undefined} /> },
    removable: { render: () => <LabelChip label={label(0)} onRemove={() => undefined} /> },
    header: { render: () => <LabelChip label={label(0)} form="header" /> },
    retired: { render: () => <LabelChip label={label(2, { retired: true })} retiredAt={at(-18, '12:00')} /> },
    several: { render: () => <LabelChips labels={[label(0), label(1), label(2)]} show={2} /> },
    'long-name': { render: () => <LabelChip label={label(0, { name: 'averylonglabelofaword' })} meaning={LONG_NAME} /> },
    arabic: { render: () => <LabelChip label={label(0, { name: ARABIC_NAME })} /> },
    'no-data': { render: () => <LabelChips labels={[]} /> },
  },
})
