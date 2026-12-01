import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Ring } from './ring'

export default defineStories({
  id: 'core/charts/ring', layer: 'core', covers: ['01:ring', '02:ring'],
  waived: {
    loading: 'While its value is read the tile around it draws its skeleton.',
    arabic: 'It is a number and a caption of ours.',
  },
  stories: {
    default: { render: () => <Ring value={62} label="delivered" size={72} caption="Delivered" /> },
    complete: { render: () => <Ring value={12} max={12} label="posted" size={132} /> },
    row: { render: () => <Ring value={3} max={12} label="booked" size={40} /> },
    'long-name': { render: () => <Ring value={NINE_DIGITS} max={100} label={LONG_NAME} caption={LONG_NAME} size={132} /> },
    'no-data': { render: () => <Ring value={null} label="delivered" /> },
  },
})
