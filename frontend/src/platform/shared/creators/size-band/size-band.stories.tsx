import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { SizeBand } from './size-band'

export default defineStories({
  id: 'shared/creators/size-band', layer: 'shared', covers: ['03:size-band'],
  waived: {
    loading: 'A band is drawn from a creator that was read. While that is read the card draws its skeleton.',
    arabic: 'The four band words are ours and are written in English.',
  },
  stories: {
    default: { render: () => <SizeBand band="micro" followers={48_200} range={{ from: 20_000, to: 199_999 }} /> },
    mark: { render: () => <SizeBand band="macro" form="mark" /> },
    placed: { render: () => <SizeBand band="micro" followers={140_000} placed={{ way: 'down', by: 'leadership' }} /> },
    'long-name': { render: () => <SizeBand band="mega" form="option" followers={NINE_DIGITS} range={{ from: 2_000_000, to: null }} /> },
    'no-data': { render: () => <SizeBand band={null} /> },
    phone: { render: () => <SizeBand band="nano" form="mark" followers={4_100} /> },
  },
})
