import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Grid } from './grid'

export default defineStories({
  id: 'core/page/grid', layer: 'core', covers: ['01:page-grid', '02:grid'],
  waived: {
    loading: 'A grid places what it is given. What loads is a child, and draws its own skeleton.',
    'no-data': 'A grid has no data of its own. A child with nothing to show is not drawn and the others close up.',
  },
  stories: {
    default: { width: 'fill', render: () => <Grid preset="main-aside"><p>Main</p><p>Aside</p></Grid> },
    tiles: { width: 'fill', render: () => <Grid preset="tiles" tile="card" as="list"><p>One</p><p>Two</p><p>Three</p><p>Four</p></Grid> },
    'long-name': { width: 'fill', render: () => <Grid preset="thirds"><p>{LONG_NAME}</p><p>{LONG_NAME}</p><p>{LONG_NAME}</p></Grid> },
    arabic: { width: 'fill', render: () => <Grid preset="halves"><p dir="auto">{ARABIC_NAME}</p><p dir="auto">{ARABIC_LINE}</p></Grid> },
  },
})
