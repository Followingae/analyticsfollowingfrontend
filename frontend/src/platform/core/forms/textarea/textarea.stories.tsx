import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Textarea } from './textarea'

export default defineStories({
  id: 'core/forms/textarea', layer: 'core', covers: ['02:textarea'],
  waived: {
    loading: 'A control is drawn with the form it stands in. While the form is read its skeleton stands there.',
  },
  stories: {
    default: { width: 'panel', render: () => <Textarea label="Note" value="The shoot moved to Thursday 17:00." onChange={() => undefined} /> },
    limit: { width: 'panel', render: () => <Textarea label="Message" value="Hello" onChange={() => undefined} limit={1024} form="fixed" rows={4} /> },
    'long-name': { width: 'panel', render: () => <Textarea label={LONG_NAME} value={`${LONG_NAME} ${LONG_NAME} ${NINE_DIGITS}`} onChange={() => undefined} limit={60} /> },
    arabic: { width: 'panel', render: () => <Textarea label="Note" value={ARABIC_LINE} onChange={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <Textarea label="Note" value="" onChange={() => undefined} placeholder="What was agreed" /> },
  },
})
