import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Field } from './field'

export default defineStories({
  id: 'core/forms/field', layer: 'core', covers: ['02:field'],
  waived: {
    loading: 'A field is drawn at once around its control. A form that loads draws its skeleton instead of its fields.',
    'no-data': 'A field always has its label and its control. An empty control is the control\'s own story.',
  },
  stories: {
    default: { width: 'panel', render: () => <Field name="title" label="Campaign name" help="As the client will read it."><p>Control</p></Field> },
    optional: { width: 'panel', render: () => <Field name="note" label="Note" optional why="kit.sample" layout="side"><p>Control</p></Field> },
    'long-name': { width: 'panel', render: () => <Field name="title" label={LONG_NAME} help={LONG_NAME}><p>Control</p></Field> },
    arabic: { width: 'panel', render: () => <Field name="title" label="Campaign name" help={ARABIC_LINE}><p dir="auto">{ARABIC_NAME}</p></Field> },
  },
})
