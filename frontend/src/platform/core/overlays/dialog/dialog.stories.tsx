import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Dialog } from './dialog'

export default defineStories({
  id: 'core/overlays/dialog', layer: 'core', covers: ['02:dialog'],
  waived: {
    'no-data': 'A dialog always has a title and a body. With nothing to ask it is not opened.',
  },
  stories: {
    default: { width: 'panel', render: () => <Dialog title="New list" line="A list is a question you keep asking." foot={<p>Cancel, Create list</p>} onClose={() => undefined}><p>Fields</p></Dialog> },
    loading: { width: 'panel', render: () => <Dialog title="New list" working foot={<p>Creating</p>} onClose={() => undefined}><p>Fields</p></Dialog> },
    refused: { width: 'panel', render: () => <Dialog title="New list" size="sm" refusal="A list with this name exists already." onClose={() => undefined}><p>Fields</p></Dialog> },
    'long-name': { width: 'panel', render: () => <Dialog title={LONG_NAME} line={LONG_NAME} size="lg" onClose={() => undefined}><p>{LONG_NAME}</p></Dialog> },
    arabic: { width: 'panel', render: () => <Dialog title="Rename the list" onClose={() => undefined}><p dir="auto">{ARABIC_NAME}</p></Dialog> },
  },
})
