import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { SaveBar } from './save-bar'

export default defineStories({
  id: 'core/forms/save-bar', layer: 'core', covers: ['02:save-bar'],
  waived: {
    arabic: 'It says counts and verbs of ours.',
  },
  stories: {
    default: { width: 'panel', render: () => <SaveBar form="docked" dirty={3} errors={0} state="idle" onSave={() => undefined} onDiscard={() => undefined} /> },
    loading: { width: 'panel', render: () => <SaveBar form="docked" dirty={3} errors={0} state="saving" onSave={() => undefined} onDiscard={() => undefined} /> },
    errors: { width: 'panel', render: () => <SaveBar form="docked" dirty={3} errors={2} state="idle" onSave={() => undefined} onDiscard={() => undefined} /> },
    saved: { width: 'panel', render: () => <SaveBar form="docked" dirty={0} errors={0} state="saved" onSave={() => undefined} onDiscard={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <SaveBar form="docked" dirty={NINE_DIGITS} errors={NINE_DIGITS} state="idle" onSave={() => undefined} onDiscard={() => undefined} label={LONG_NAME} /> },
    'no-data': { width: 'panel', render: () => <SaveBar form="docked" dirty={0} errors={0} state="idle" onSave={() => undefined} onDiscard={() => undefined} /> },
  },
})
