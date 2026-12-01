import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, SARA } from '@/platform/kit/fixtures/core'
import { PORTS } from '@/platform/kit/fixtures/ports'
import { Combobox } from './combobox'

const CITIES = [{ value: 'dubai', label: 'Dubai', meta: 'UAE' }, { value: 'riyadh', label: 'Riyadh', meta: 'Saudi Arabia' }]

export default defineStories({
  id: 'core/forms/combobox', layer: 'core', covers: ['02:combobox'],
  waived: {
    loading: 'Closed, it shows what is chosen. Its list draws a line under the search while the server looks, and that needs an answer of its own in the builder\'s stories.',
  },
  stories: {
    default: { width: 'panel', render: () => <Combobox label="Client" find={(text) => PORTS.records(text, ['client'])} value={BRAND_CO} onChange={() => undefined} placeholder="Choose a client" clearable /> },
    plain: { width: 'panel', render: () => <Combobox kind="plain" label="City" options={CITIES} value="dubai" onChange={() => undefined} placeholder="Choose a city" form="inline" size="sm" /> },
    create: { width: 'panel', render: () => <Combobox label="Client" find={(text) => PORTS.records(text, ['client'])} value={null} onChange={() => undefined} placeholder="Choose a client" create={{ label: (text) => `Add ${text} as a client`, onCreate: () => undefined }} /> },
    'long-name': { width: 'panel', render: () => <Combobox label={LONG_NAME} find={(text) => PORTS.records(text, ['client'])} value={{ ...BRAND_CO, name: LONG_NAME }} onChange={() => undefined} placeholder={LONG_NAME} /> },
    arabic: { width: 'panel', render: () => <Combobox label="Creator" find={(text) => PORTS.people(text)} value={{ ...SARA, name: ARABIC_NAME }} onChange={() => undefined} placeholder="Choose a creator" /> },
    'no-data': { width: 'panel', render: () => <Combobox label="Client" find={(text) => PORTS.records(text, ['client'])} value={null} onChange={() => undefined} placeholder="Choose a client" /> },
  },
})
