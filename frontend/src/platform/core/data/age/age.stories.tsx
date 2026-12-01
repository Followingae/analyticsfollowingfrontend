import { defineStories } from '@/platform/kit/define'
import { at, fromNow } from '@/platform/kit/fixtures/clock'
import { Age } from './age'

export default defineStories({
  id: 'core/data/age', layer: 'core', covers: ['02:age'],
  waived: {
    loading: 'It draws an age that was read. While it is read the row draws its skeleton.',
    arabic: 'It is digits and one letter of ours.',
  },
  stories: {
    default: { render: () => <Age since={at(-2, '10:00')} /> },
    old: { render: () => <Age since={at(-5, '10:00')} /> },
    late: { render: () => <Age since={at(-2, '10:00')} due={fromNow(-180)} /> },
    text: { render: () => <Age since={at(-9, '10:00')} form="text" limit={[2, 4]} /> },
    'long-name': { render: () => <Age since={at(-400, '10:00')} due={at(-390, '10:00')} /> },
    'no-data': { render: () => <Age since={null} /> },
  },
})
