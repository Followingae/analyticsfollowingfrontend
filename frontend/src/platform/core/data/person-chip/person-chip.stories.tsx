import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LINA, LONG_NAME, NOURA, OMAR, SARA } from '@/platform/kit/fixtures/core'
import { PersonChip } from './person-chip'

export default defineStories({
  id: 'core/data/person-chip', layer: 'core', covers: ['02:person-chip'],
  stories: {
    default: { render: () => <PersonChip person={OMAR} /> },
    sentence: { render: () => <PersonChip person={null} owner="client" form="sentence" mode="waiting" /> },
    assignable: { render: () => <PersonChip person={LINA} onDuty onAssign={() => undefined} /> },
    away: { render: () => <PersonChip person={NOURA} away={{ until: at(6, '09:00'), cover: OMAR }} /> },
    loading: { render: () => <PersonChip person={LINA} onAssign={() => undefined} working="Giving" /> },
    'long-name': { width: 'panel', render: () => <PersonChip person={{ ...SARA, name: LONG_NAME }} /> },
    arabic: { render: () => <PersonChip person={{ ...SARA, name: ARABIC_NAME }} /> },
    'no-data': { render: () => <PersonChip person={null} /> },
  },
})
