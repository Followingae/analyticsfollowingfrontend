import { defineStories } from '@/platform/kit/define'
import { Kbd } from './kbd'

export default defineStories({
  id: 'core/actions/kbd', layer: 'core', covers: ['02:kbd'],
  waived: {
    loading: 'A key cap is static.',
    arabic: 'A key cap shows the Latin letter of the key on every layout.',
    'no-data': 'A key cap always has its key.',
  },
  stories: {
    default: { render: () => <Kbd keys="Ctrl+k" /> },
    sequence: { render: () => <Kbd keys="g t" /> },
    'long-name': { render: () => <Kbd keys="Ctrl+Shift+ArrowRight" /> },
  },
})
