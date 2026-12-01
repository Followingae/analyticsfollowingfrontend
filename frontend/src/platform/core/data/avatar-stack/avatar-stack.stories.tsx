import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, creatorRef, LINA, LONG_NAME, many, OMAR, PEOPLE, SARA } from '@/platform/kit/fixtures/core'
import { AvatarStack } from './avatar-stack'

export default defineStories({
  id: 'core/data/avatar-stack', layer: 'core', covers: ['02:avatar-stack'],
  waived: {
    loading: 'Faces arrive with the record they belong to. Until then the header draws its skeleton.',
  },
  stories: {
    default: { render: () => <AvatarStack label="On this booking" people={PEOPLE} /> },
    presence: { render: () => <AvatarStack label="On this record now" people={[{ ...OMAR, role: 'Account Manager', doing: 'Editing prices' }, LINA]} size={24} presence /> },
    'long-name': { render: () => <AvatarStack label={LONG_NAME} people={many(12, (i) => ({ ...creatorRef(i), name: LONG_NAME }))} /> },
    arabic: { render: () => <AvatarStack label="On this booking" people={[{ ...SARA, name: ARABIC_NAME }, OMAR]} /> },
    'no-data': { render: () => <AvatarStack label="On this booking" people={[]} /> },
  },
})
