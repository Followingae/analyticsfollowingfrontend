import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { ViewMenu } from './view-menu'

const COLUMNS = [{ id: 'name', header: 'Creator', locked: true }, { id: 'stage', header: 'Stage' }, { id: 'followers', header: 'Followers' }]

export default defineStories({
  id: 'core/lists/view-menu', layer: 'core', covers: ['02:view-menu'],
  waived: {
    loading: 'Columns are declared by the screen. Nothing is read.',
    arabic: 'Column headers are written by us.',
  },
  stories: {
    default: { render: () => <ViewMenu columns={COLUMNS} state={{ order: ['name', 'stage', 'followers'], hidden: ['followers'], widths: {} }} onChange={() => undefined} onReset={() => undefined} /> },
    'long-name': { render: () => <ViewMenu columns={COLUMNS.map((c) => ({ ...c, header: LONG_NAME }))} state={{ order: [], hidden: [], widths: {} }} onChange={() => undefined} onReset={() => undefined} /> },
    'no-data': { render: () => <ViewMenu columns={[]} state={{ order: [], hidden: [], widths: {} }} onChange={() => undefined} onReset={() => undefined} /> },
  },
})
