import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Cluster, Row, Stack } from './stack'

export default defineStories({
  id: 'core/page/stack', layer: 'core', covers: ['02:stack'],
  waived: {
    loading: 'A stack places what it is given and has no state of its own.',
    'no-data': 'A stack has no data of its own. Without children it is not drawn.',
  },
  stories: {
    default: { width: 'panel', render: () => <Stack gap="s4"><p>One</p><p>Two</p><p>Three</p></Stack> },
    row: { width: 'panel', render: () => <Row gap="s2" align="center" justify="between"><p>Start</p><p>End</p></Row> },
    cluster: { width: 'panel', render: () => <Cluster gap="s2" as="list"><p>One</p><p>Two</p><p>Three</p></Cluster> },
    'long-name': { width: 'panel', render: () => <Row gap="s2"><p>{LONG_NAME}</p><p>{LONG_NAME}</p></Row> },
    arabic: { width: 'panel', render: () => <Stack gap="s2"><p dir="auto">{ARABIC_NAME}</p><p dir="auto">{ARABIC_LINE}</p></Stack> },
  },
})
