import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { EditRoundsChip } from './edit-rounds-chip'

export default defineStories({
  id: 'shared/review/edit-rounds-chip', layer: 'shared', covers: ['07:edit-rounds-chip'],
  waived: {
    loading: 'It is drawn from an item that was read. While that is read the panel around it draws its skeleton.',
    arabic: 'It says a count in our own words, which are written in English.',
  },
  stories: {
    default: { render: () => <EditRoundsChip allowed={2} used={1} /> },
    'used-up': { render: () => <EditRoundsChip allowed={2} used={2} /> },
    caption: { render: () => <EditRoundsChip allowed={2} used={0} form="caption" /> },
    'given-back': { width: 'panel', render: () => <EditRoundsChip allowed={2} used={1} givenBack={1} /> },
    'long-name': { render: () => <EditRoundsChip allowed={NINE_DIGITS} used={3} /> },
    'no-data': { render: () => <EditRoundsChip allowed={null} used={0} /> },
    phone: { render: () => <EditRoundsChip allowed={1} used={0} /> },
  },
})
