import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { CategoryChips } from './category-chips'

export default defineStories({
  id: 'shared/creators/category-chips', layer: 'shared', covers: ['03:category-chips'],
  waived: {
    loading: 'Categories are drawn from a creator that was read. While that is read the card draws its skeleton.',
  },
  stories: {
    default: { render: () => <CategoryChips label="Categories" decided={['Food', 'Travel', 'Family', 'Fitness', 'Beauty']} inferred={['Lifestyle']} /> },
    inferred: { render: () => <CategoryChips label="Categories" decided={[]} inferred={['Lifestyle', 'Fashion']} form="one" /> },
    all: { width: 'panel', render: () => <CategoryChips label="Categories" decided={['Food', 'Travel', 'Family', 'Fitness', 'Beauty']} inferred={[]} form="all" onPick={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <CategoryChips label="Categories" decided={[LONG_NAME, LONG_NAME]} inferred={[]} /> },
    arabic: { render: () => <CategoryChips label="Categories" decided={[ARABIC_NAME]} inferred={[]} /> },
    'no-data': { render: () => <CategoryChips label="Categories" decided={[]} inferred={[]} /> },
    phone: { render: () => <CategoryChips label="Categories" decided={['Food', 'Travel', 'Family']} inferred={[]} form="one" /> },
  },
})
