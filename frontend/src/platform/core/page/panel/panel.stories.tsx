import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Panel, PanelSkeleton } from './panel'

export default defineStories({
  id: 'core/page/panel', layer: 'core', covers: ['02:panel'],
  waived: {
    'no-data': 'A panel without data is not drawn at all: the screen leaves it out.',
  },
  stories: {
    default: { width: 'panel', render: () => <Panel title="Waiting on the client" line="Three pieces of Summer Launch" foot={<p>See all</p>}><p>Body</p></Panel> },
    loading: { width: 'panel', render: () => <PanelSkeleton title lines={3} /> },
    'long-name': { width: 'panel', render: () => <Panel title={LONG_NAME} line={LONG_NAME}><p>{LONG_NAME}</p></Panel> },
    arabic: { width: 'panel', render: () => <Panel title={ARABIC_NAME} line={ARABIC_LINE}><p dir="auto">{ARABIC_LINE}</p></Panel> },
    quiet: { width: 'panel', render: () => <Panel form="quiet" label="Bookings by month"><p>Chart</p></Panel> },
  },
})
