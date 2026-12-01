import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { UserText } from './user-text'

export default defineStories({
  id: 'core/data/user-text', layer: 'core', covers: ['01:arabic-text', '04:arabic-text'],
  waived: {
    loading: 'It draws text that was read. While it is read the block around it draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <UserText>The shoot moved to Thursday 17:00. Sara confirmed.</UserText> },
    'long-name': { width: 'panel', render: () => <UserText form="line" step="title" as="h2">{`${LONG_NAME} ${NINE_DIGITS}`}</UserText> },
    arabic: { width: 'panel', render: () => <UserText step="title" as="h2">{ARABIC_NAME}</UserText> },
    'arabic-block': { width: 'panel', render: () => <UserText clamp={3}>{`${ARABIC_LINE}\nThe shoot moved to Thursday 17:00.\n${ARABIC_LINE}`}</UserText> },
    name: { width: 'panel', render: () => <UserText form="name">{ARABIC_NAME}</UserText> },
    'no-data': { width: 'panel', render: () => <UserText>{null}</UserText> },
  },
})
