import { defineStories } from '@/platform/kit/define'
import { Skeleton } from './skeleton'

export default defineStories({
  id: 'core/feedback/skeleton', layer: 'core', covers: ['02:skeleton'],
  waived: {
    'long-name': 'A skeleton holds no text.',
    arabic: 'A skeleton holds no text.',
    'no-data': 'A skeleton stands for data that is on its way. Data that is not known is a Dash, or nothing.',
  },
  stories: {
    default: { width: 'panel', render: () => <Skeleton shape="text" lines={3} /> },
    loading: { width: 'panel', render: () => <Skeleton shape="row" lines={2} leading count={3} /> },
    table: { width: 'fill', render: () => <Skeleton shape="table" columns={['minmax(220px,2fr)', '150px', '110px']} rows={12} /> },
    shapes: { width: 'panel', render: () => <div className="flex flex-col gap-s3"><Skeleton shape="figure" size="l" /><Skeleton shape="avatar" size={56} /><Skeleton shape="tile" /><Skeleton shape="columns" height={160} /><Skeleton shape="header" /><Skeleton shape="control" size="field" /></div> },
  },
})
