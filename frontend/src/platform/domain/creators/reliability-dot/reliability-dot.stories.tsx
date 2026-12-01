import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { ReliabilityDot } from './reliability-dot'

export default defineStories({
  id: 'domain/creators/reliability-dot', layer: 'domain', covers: ['03:reliability-dot'],
  waived: {
    loading: 'While a creator\'s record is read the dot is not drawn.',
    arabic: 'Its line is the server\'s sentence about counts, written in English.',
    'by-role': 'Every role of the team reads the same dot. It holds no amount.',
  },
  stories: {
    default: { render: () => <ReliabilityDot summary={{ standing: 'good', line: '4 of 4 on time' }} form="words" /> },
    dot: { render: () => <ReliabilityDot summary={{ standing: 'warn', line: '1 late content' }} /> },
    bad: { render: () => <ReliabilityDot summary={{ standing: 'bad', line: '1 late cancellation' }} form="words" /> },
    never: { render: () => <ReliabilityDot summary={{ standing: 'none', line: null }} form="words" /> },
    'long-name': { width: 'panel', render: () => <ReliabilityDot summary={{ standing: 'bad', line: LONG_NAME }} form="words" /> },
    'no-data': { render: () => <ReliabilityDot summary={null} /> },
  },
})
