import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { ListGroup } from './list-group'

export default defineStories({
  id: 'core/lists/list-group', layer: 'core', covers: ['02:list-group'],
  waived: {
    loading: 'A group is drawn with its rows. While they are read the list draws skeleton rows without groups.',
  },
  stories: {
    default: { width: 'panel', render: () => <ListGroup label="Today" count={2}><p>Row</p><p>Row</p></ListGroup> },
    fold: { width: 'panel', render: () => <ListGroup label="Waiting on the client" count={4} fold={{ open: false, onToggle: () => undefined }} action={<span>Remind all</span>}><p>Row</p></ListGroup> },
    'long-name': { width: 'panel', render: () => <ListGroup label={LONG_NAME} count={NINE_DIGITS}><p>{LONG_NAME}</p></ListGroup> },
    arabic: { width: 'panel', render: () => <ListGroup label={<span dir="auto">{ARABIC_NAME}</span>} count={1}><p dir="auto">{ARABIC_LINE}</p></ListGroup> },
    'no-data': { width: 'panel', render: () => <ListGroup label="No owner" count={null}><p>Row</p></ListGroup> },
  },
})
