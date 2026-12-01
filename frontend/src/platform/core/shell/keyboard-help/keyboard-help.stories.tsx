import { defineStories } from '@/platform/kit/define'
import { KeyboardHelp } from './keyboard-help'

export default defineStories({
  id: 'core/shell/keyboard-help', layer: 'core', covers: ['02:keyboard-help'],
  waived: {
    loading: 'The keys are on the device. Nothing is read.',
    'long-name': 'Its lines are the labels of bindings, a few words each.',
    arabic: 'Its lines are written by us, and a key shows its Latin letter on every layout.',
    'no-data': 'A page always has the keys of the whole platform.',
  },
  stories: {
    default: { width: 'panel', render: () => <KeyboardHelp open onClose={() => undefined} first="list" singleKeys onSingleKeys={() => undefined} /> },
    off: { width: 'panel', render: () => <KeyboardHelp open onClose={() => undefined} singleKeys={false} onSingleKeys={() => undefined} /> },
    closed: { render: () => <KeyboardHelp open={false} onClose={() => undefined} singleKeys onSingleKeys={() => undefined} /> },
  },
})
