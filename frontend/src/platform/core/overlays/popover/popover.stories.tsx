import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Popover } from './popover'

export default defineStories({
  id: 'core/overlays/popover', layer: 'core', covers: ['02:popover'],
  waived: {
    loading: 'A popover holds what it is given. What loads inside it draws its own skeleton.',
    'no-data': 'With nothing to hold it is not drawn: its opener is left out.',
  },
  stories: {
    default: { render: () => <Popover trigger={<span>Filters</span>} label="Filters"><p>Controls</p></Popover> },
    'long-name': { width: 'panel', render: () => <Popover trigger={<span>{LONG_NAME}</span>} label={LONG_NAME} size="compact" side="bottom" align="start"><p>{LONG_NAME}</p></Popover> },
    arabic: { render: () => <Popover trigger={<span dir="auto">{ARABIC_NAME}</span>} label="People"><p dir="auto">{ARABIC_NAME}</p></Popover> },
  },
})
