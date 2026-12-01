import { defineStories } from '@/platform/kit/define'
import { CreatorFlags } from './creator-flags'

export default defineStories({
  id: 'domain/creators/creator-flags', layer: 'domain', covers: ['03:creator-flags'],
  waived: {
    loading: 'Flags are drawn from a creator that was read. While that is read the header draws its skeleton.',
    arabic: 'The words of the flags are ours and are written in English.',
    'by-role': 'Every role of the team reads the same flags.',
  },
  stories: {
    default: { width: 'panel', render: () => <CreatorFlags flags={['on_app', 'whatsapp', 'managed']} /> },
    glyphs: { render: () => <CreatorFlags flags={['on_app', 'model', 'paused']} form="glyphs" /> },
    'long-name': { width: 'panel', render: () => <CreatorFlags flags={['on_app', 'whatsapp', 'scout_contacted', 'model', 'managed', 'offline', 'paused']} onPick={() => undefined} /> },
    'no-data': { render: () => <CreatorFlags flags={[]} /> },
  },
})
