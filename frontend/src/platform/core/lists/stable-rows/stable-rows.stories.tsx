import { defineStories } from '@/platform/kit/define'
import { useStableRows } from './stable-rows'

function Probe({ reading }: { reading: boolean }) {
    const stable = useStableRows([{ id: 'a' }, { id: 'b' }, { id: 'c' }], reading)
    return <p>{`${stable.rows.length} rows, ${stable.newer} new`}</p>
  }

export default defineStories({
  id: 'core/lists/stable-rows', layer: 'core', covers: [],
  waived: {
    loading: 'A hook over rows that were read. It never loads.',
    'long-name': 'A hook draws nothing.',
    arabic: 'A hook draws nothing.',
    'no-data': 'Without rows it answers no rows and nothing new.',
  },
  stories: {
    default: { render: () => <Probe reading={false} /> },
    reading: { render: () => <Probe reading /> },
  },
})
