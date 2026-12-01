import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LINA, LONG_NAME, OMAR, SARA } from '@/platform/kit/fixtures/core'
import { PORTS } from '@/platform/kit/fixtures/ports'
import { MultiSelect } from './multi-select'

const CATEGORIES = [{ value: 'food', label: 'Food', count: 12 }, { value: 'travel', label: 'Travel', count: 8 }, { value: 'beauty', label: 'Beauty', count: 3 }]

export default defineStories({
  id: 'core/forms/multi-select', layer: 'core', covers: ['02:multi-select'],
  waived: {
    loading: 'Closed, it shows what is chosen. Its list draws a line under the search while the server looks, and that needs an answer of its own in the builder\'s stories.',
  },
  stories: {
    default: { width: 'panel', render: () => <MultiSelect kind="plain" label="Categories" options={CATEGORIES} value={['food', 'travel']} onChange={() => undefined} placeholder="Choose categories" max={{ count: 2, line: 'Up to 2 categories' }} /> },
    count: { render: () => <MultiSelect kind="plain" label="Country" options={CATEGORIES} value={['food']} onChange={() => undefined} placeholder="Country" trigger="count" /> },
    people: { width: 'panel', render: () => <MultiSelect label="Who is told" find={(text) => PORTS.people(text)} value={[OMAR, LINA]} onChange={() => undefined} placeholder="Choose people" /> },
    'long-name': { width: 'panel', render: () => <MultiSelect label={LONG_NAME} find={(text) => PORTS.people(text)} value={[{ ...SARA, name: LONG_NAME }, { ...OMAR, name: LONG_NAME }]} onChange={() => undefined} placeholder={LONG_NAME} /> },
    arabic: { width: 'panel', render: () => <MultiSelect label="Who is told" find={(text) => PORTS.people(text)} value={[{ ...SARA, name: ARABIC_NAME }]} onChange={() => undefined} placeholder="Choose people" /> },
    'no-data': { width: 'panel', render: () => <MultiSelect kind="plain" label="Categories" options={CATEGORIES} value={[]} onChange={() => undefined} placeholder="Choose categories" /> },
  },
})
