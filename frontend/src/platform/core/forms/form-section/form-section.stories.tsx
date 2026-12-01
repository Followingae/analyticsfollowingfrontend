import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { FormSection } from './form-section'

export default defineStories({
  id: 'core/forms/form-section', layer: 'core', covers: ['02:form-section'],
  waived: {
    loading: 'A section is drawn at once. A form that loads draws the skeleton of its fields inside it.',
    'no-data': 'A section without a field is not drawn.',
  },
  stories: {
    default: { width: 'fill', render: () => <FormSection id="dates" title="Dates" line="When creators may post."><p>Fields</p></FormSection> },
    dirty: { width: 'fill', render: () => <FormSection id="dates" title="Dates" dirty={2} errors={1} form="stacked" why="kit.sample"><p>Fields</p></FormSection> },
    'long-name': { width: 'fill', render: () => <FormSection id="dates" title={LONG_NAME} line={LONG_NAME}><p>{LONG_NAME}</p></FormSection> },
    arabic: { width: 'fill', render: () => <FormSection id="dates" title="Dates" line={ARABIC_LINE}><p dir="auto">{ARABIC_NAME}</p></FormSection> },
  },
})
