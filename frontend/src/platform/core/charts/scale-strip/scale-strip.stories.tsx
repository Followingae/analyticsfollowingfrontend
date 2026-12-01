import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { ScaleStrip } from './scale-strip'

export default defineStories({
  id: 'core/charts/scale-strip', layer: 'core', covers: [],
  waived: {
    loading: 'While its numbers are read the panel around it draws its skeleton.',
    arabic: 'It is numbers and labels of ours.',
  },
  stories: {
    default: { width: 'panel', render: () => <ScaleStrip label="Followers in this band" min={10_000} max={100_000} points={[12_000, 18_000, 25_000, 40_000, 64_000, 90_000]} median={32_000} marker={{ value: 48_000, label: 'This creator' }} format="count" /> },
    money: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <ScaleStrip label="Reel rates in this band" min={100_000} max={900_000} points={[150_000, 200_000, 320_000, 500_000]} median={260_000} marker={{ value: 300_000, label: 'This creator' }} format={{ money: 'cost' }} /> },
    'long-name': { width: 'panel', render: () => <ScaleStrip label={LONG_NAME} min={0} max={NINE_DIGITS} points={[NINE_DIGITS / 2]} marker={{ value: NINE_DIGITS, label: LONG_NAME }} format="count" /> },
    'no-data': { width: 'panel', render: () => <ScaleStrip label="Followers in this band" min={10_000} max={100_000} points={[]} median={null} marker={null} format="count" /> },
  },
})
