import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { KeyValue, KeyValueSkeleton } from './key-value'

export default defineStories({
  id: 'core/data/key-value', layer: 'core', covers: ['02:key-value'],
  stories: {
    default: { width: 'panel', render: () => <KeyValue form="list" items={[{ label: 'Client', value: 'Brand Co' }, { label: 'Owner', value: 'Omar Khalil' }, { label: 'Phone', value: '+971 50 000 0000', copy: '+971500000000' }]} /> },
    strip: { width: 'fill', render: () => <KeyValue form="strip" items={[{ label: 'Client', value: 'Brand Co' }, { label: 'Starts', value: 'Thu 3 Dec' }, { label: 'Creators', value: '12' }]} /> },
    loading: { width: 'panel', render: () => <KeyValueSkeleton form="list" count={3} /> },
    'long-name': { width: 'panel', render: () => <KeyValue form="stacked" items={[{ label: LONG_NAME, value: `${LONG_NAME} ${NINE_DIGITS}` }]} /> },
    arabic: { width: 'panel', render: () => <KeyValue form="list" items={[{ label: 'Name', value: <span dir="auto">{ARABIC_NAME}</span> }, { label: 'Note', value: <span dir="auto">{ARABIC_LINE}</span> }]} /> },
    'no-data': { width: 'panel', render: () => <KeyValue form="list" items={[{ label: 'Client', value: null, what: 'No client yet' }, { label: 'Owner', value: null }]} /> },
  },
})
