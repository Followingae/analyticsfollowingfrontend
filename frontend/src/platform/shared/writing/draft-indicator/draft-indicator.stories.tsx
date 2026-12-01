import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { DraftIndicator } from './draft-indicator'

export default defineStories({
  id: 'shared/writing/draft-indicator', layer: 'shared', covers: ['04:draft-indicator'],
  waived: {
    'long-name': 'It says three fixed words and a time. It holds no name.',
    arabic: 'It says three fixed words of ours and a time, and nothing a person wrote.',
  },
  stories: {
    default: { render: () => <DraftIndicator state="saved" at={at(0, '14:02')} /> },
    restore: { width: 'panel', render: () => <DraftIndicator form="restore" state="saved" at={at(0, '14:02')} onDiscard={() => undefined} /> },
    glyph: { render: () => <DraftIndicator form="glyph" state="saved" /> },
    conflict: { width: 'panel', render: () => <DraftIndicator form="restore" state="conflict" at={at(0, '13:40')} onUndo={() => undefined} onDiscard={() => undefined} /> },
    loading: { render: () => <DraftIndicator state="saving" /> },
    'no-data': { render: () => <DraftIndicator state={null} /> },
    phone: { width: 'panel', render: () => <DraftIndicator form="restore" state="saved" at={at(-1, '21:15')} onDiscard={() => undefined} /> },
  },
})
