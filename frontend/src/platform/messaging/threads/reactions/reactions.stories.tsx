import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import type { Reaction } from './reactions.types'
import { ReactionPicker, Reactions } from './reactions'

const given: readonly Reaction[] = [{ glyph: 'thumbsUp', n: 3, mine: true, who: ['Talent', 'Account Manager', 'the founder'] }, { glyph: 'check', n: 1, mine: false, who: ['Talent'] }]

export default defineStories({
  id: 'messaging/threads/reactions', layer: 'messaging', covers: ['04:reactions'],
  dont: ['Never draw a sign from a font of pictures. The eight glyphs have names and are drawn by Glyph.'],
  waived: {
    loading: 'It draws what it was given. The row that reads it draws the skeleton.',
  },
  stories: {
    default: { render: () => <Reactions reactions={given} onReact={() => undefined} add /> },
    'read-only': { render: () => <Reactions reactions={given} /> },
    received: { render: () => <Reactions reactions={[]} received={ARABIC_NAME} /> },
    picker: { width: 'panel', render: () => <ReactionPicker recent={['thumbsUp', 'heart']} onChoose={() => undefined} /> },
    'long-name': { render: () => <Reactions reactions={[{ glyph: 'star', n: NINE_DIGITS, mine: false, who: [LONG_NAME] }]} onReact={() => undefined} /> },
    arabic: { render: () => <Reactions reactions={[{ glyph: 'heart', n: 2, mine: false, who: [ARABIC_NAME] }]} onReact={() => undefined} /> },
    'no-data': { render: () => <Reactions reactions={[]} /> },
  },
})
