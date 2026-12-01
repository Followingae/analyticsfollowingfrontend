import * as z from 'zod/mini'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Form, useFpForm } from './form'

const Schema = z.object({ name: z.string() })
function Sample({ name }: { name: string }) {
    const of = useFpForm({ schema: Schema, defaults: { name }, submit: () => Promise.resolve('done') })
    return <Form of={of} label="Campaign" kind="dialog"><p dir="auto">{of.form.getValues('name')}</p></Form>
  }

export default defineStories({
  id: 'core/forms/form', layer: 'core', covers: ['02:form'],
  waived: {
    loading: 'A form is drawn from defaults that were read. While they are read the page draws the skeleton of its fields.',
  },
  stories: {
    default: { width: 'panel', render: () => <Sample name="Summer Launch" /> },
    'long-name': { width: 'panel', render: () => <Sample name={`${LONG_NAME} ${NINE_DIGITS}`} /> },
    arabic: { width: 'panel', render: () => <Sample name={ARABIC_NAME} /> },
    'no-data': { width: 'panel', render: () => <Sample name="" /> },
  },
})
