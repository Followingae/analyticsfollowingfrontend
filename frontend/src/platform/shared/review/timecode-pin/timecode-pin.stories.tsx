import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME } from '@/platform/kit/fixtures/core'
import { pin } from '@/platform/kit/fixtures/domain'
import { TimecodePin } from './timecode-pin'

export default defineStories({
  id: 'shared/review/timecode-pin', layer: 'shared', covers: ['07:timecode-pin'],
  waived: {
    loading: 'A pin is drawn from a note that was read or is being written. It has nothing to wait for.',
  },
  stories: {
    default: { render: () => <TimecodePin pin={pin(0)} onSeek={() => undefined} /> },
    draft: { render: () => <TimecodePin pin={pin(1, { state: 'draft' })} onRemove={() => undefined} /> },
    resolved: { render: () => <TimecodePin pin={pin(2, { state: 'resolved' })} /> },
    point: { render: () => <TimecodePin pin={pin(1, { anchor: { on: 'point', x: 0.4, y: 0.3, media: null } })} form="dot" /> },
    'long-name': { width: 'panel', render: () => <TimecodePin pin={pin(0, { note: LONG_NAME, anchor: { on: 'frame', frame: 3, seconds: 4 } })} /> },
    arabic: { render: () => <TimecodePin pin={pin(0, { note: ARABIC_LINE })} /> },
    'no-data': { render: () => <TimecodePin pin={pin(0, { note: '' })} form="marker" /> },
    phone: { render: () => <TimecodePin pin={pin(0)} form="chip" onSeek={() => undefined} /> },
  },
})
