import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, many } from '@/platform/kit/fixtures/core'
import { CAPTION, CHECKS } from '@/platform/kit/fixtures/domain'
import { CaptionBlock } from './caption-block'

export default defineStories({
  id: 'shared/review/caption-block', layer: 'shared', covers: ['07:caption-block'],
  waived: {
    loading: 'It is drawn from a version that was read. While that is read the panel around it draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <CaptionBlock caption={CAPTION} checks={CHECKS} onAdd={() => undefined} /> },
    compact: { width: 'panel', render: () => <CaptionBlock caption={CAPTION} checks={[]} form="compact" /> },
    diff: { width: 'panel', render: () => <CaptionBlock caption={CAPTION} before="Summer is here. Come and try the new menu." checks={[]} form="diff" /> },
    team: { width: 'panel', render: () => <CaptionBlock caption={CAPTION} checks={CHECKS} onConfirm={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <CaptionBlock caption={many(12, () => LONG_NAME).join(' ')} checks={[{ id: 'c1', label: LONG_NAME, result: 'missing' }]} /> },
    arabic: { width: 'panel', render: () => <CaptionBlock caption={ARABIC_LINE} checks={CHECKS} /> },
    'no-data': { width: 'panel', render: () => <CaptionBlock caption={null} checks={CHECKS} /> },
    phone: { width: 'panel', render: () => <CaptionBlock caption={CAPTION} checks={CHECKS.slice(0, 2)} /> },
  },
})
