import { defineStories } from '@/platform/kit/define'
import { Stub } from './stub'

export default defineStories({
  id: 'core/feedback/stub', layer: 'core', covers: [],
  do: ['Draw it from the typed stub of a module whose wave has not come, with the height and the parts of the real thing.'],
  dont: ['Never leave it in a module whose wave is closed: the coverage check refuses it.', 'Never draw it in a screen as a way to say that something is coming.'],
  waived: {
    loading: 'A stub is what stands while a module is not built: it reads nothing, so it never loads.',
    arabic: 'It says the name of a component, which is a word of the code and never a word of a person.',
  },
  stories: {
    default: { width: 'panel', render: () => <Stub name="MetricTile" size="tile" parts={['label', 'figure', 'change', 'sparkline']} /> },
    'long-name': { width: 'panel', render: () => <Stub name="PlatformsAndDeliverablesPickerWithAVeryLongNameThatMustNotPushItsCell" size="row" parts={['platform', 'deliverable', 'quantity', 'a part with a long name of its own', 'another']} /> },
    'no-data': { render: () => <Stub name="StatusChip" size="chip" /> },
    sizes: { width: 'panel', render: () => <div className="flex flex-col items-start gap-s3">{(['text', 'chip', 'control', 'field', 'row', 'row-2', 'bar', 'tile', 'block'] as const).map((size) => <Stub key={size} name={size} size={size} parts={['part']} />)}</div> },
    container: { width: 'panel', render: () => <Stub name="Panel" size="panel" parts={['title', 'body', 'foot']}><Stub name="ListRow" size="row" /><Stub name="ListRow" size="row" /></Stub> },
  },
})
