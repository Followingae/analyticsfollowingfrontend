import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { SourceBadge } from './source-badge'

export default defineStories({
  id: 'domain/creators/source-badge', layer: 'domain', covers: ['03:source-badge'],
  waived: {
    loading: 'A badge is drawn from a creator that was read. While that is read the card draws its skeleton.',
    'long-name': 'It says one of five fixed words. It holds no name.',
    arabic: 'Its five words are ours and are written in English.',
    'by-role': 'Every role of the team reads the same badge.',
  },
  stories: {
    default: { render: () => <SourceBadge sources={[{ key: 'app', since: at(-18, '10:00') }]} form="label" /> },
    several: { render: () => <SourceBadge sources={[{ key: 'database', since: at(-200, '10:00') }, { key: 'app', since: at(-18, '10:00') }]} /> },
    option: { render: () => <SourceBadge sources={[{ key: 'search', since: null }]} form="option" on onPick={() => undefined} /> },
    'no-data': { render: () => <SourceBadge sources={[]} /> },
  },
})
