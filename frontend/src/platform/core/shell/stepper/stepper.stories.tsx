import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Stepper } from './stepper'

const STEPS = [{ id: 'client', label: 'Client', value: 'Brand Co' }, { id: 'creators', label: 'Creators', value: '12 creators', bad: true }, { id: 'dates', label: 'Dates' }, { id: 'review', label: 'Review' }]

export default defineStories({
  id: 'core/shell/stepper', layer: 'core', covers: ['02:stepper'],
  waived: {
    loading: 'The steps are declared by the screen and drawn at once.',
  },
  stories: {
    default: { width: 'fill', render: () => <Stepper label="Steps of the new campaign" steps={STEPS} at="dates" onStep={() => undefined} /> },
    column: { width: 'panel', render: () => <Stepper label="Steps of the new campaign" steps={STEPS} at="creators" reached="dates" onStep={() => undefined} form="column" /> },
    count: { width: 'panel', render: () => <Stepper label="Steps of the new campaign" steps={STEPS} at="creators" onStep={() => undefined} form="count" /> },
    'long-name': { width: 'fill', render: () => <Stepper label={LONG_NAME} steps={STEPS.map((s) => ({ ...s, label: LONG_NAME, value: `${LONG_NAME} ${NINE_DIGITS}` }))} at="client" onStep={() => undefined} form="column" /> },
    arabic: { width: 'panel', render: () => <Stepper label="Steps" steps={[{ id: 'client', label: 'Client', value: ARABIC_NAME }, { id: 'dates', label: 'Dates' }]} at="dates" onStep={() => undefined} form="column" /> },
    'no-data': { width: 'fill', render: () => <Stepper label="Steps of the new campaign" steps={STEPS.map((s) => ({ id: s.id, label: s.label }))} at="client" onStep={() => undefined} /> },
  },
})
