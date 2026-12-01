import type { Column } from '@/platform/core/lists/data-table'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { DataCell } from './data-cell'

interface Row { id: string; name: string; followers: number | null; tags: readonly string[] }
const ROW: Row = { id: 'r1', name: 'Sara Haddad', followers: 12_480, tags: ['Food', 'Travel', 'Beauty'] }
const NAME: Column<Row> = { kind: 'entity', id: 'name', header: 'Creator', width: '2fr', phone: 'title', of: (r) => ({ kind: 'creator', id: r.id, name: r.name, meta: '@sara' }) }
const FOLLOWERS: Column<Row> = { kind: 'figure', id: 'followers', header: 'Followers', width: '110px', phone: 'meta', format: 'count', of: (r) => r.followers, what: 'Followers not measured' }
const TAGS: Column<Row> = { kind: 'tags', id: 'tags', header: 'Categories', width: '200px', phone: 'hidden', of: (r) => r.tags }

export default defineStories({
  id: 'core/lists/data-cell', layer: 'core', covers: ['02:data-cell'],
  waived: {
    loading: 'A cell is drawn from a row that was read. While rows are read the table draws its skeleton.',
  },
  stories: {
    default: { render: () => <DataCell column={NAME} row={ROW} /> },
    figure: { render: () => <DataCell column={FOLLOWERS} row={ROW} /> },
    tags: { render: () => <DataCell column={TAGS} row={ROW} /> },
    'long-name': { width: 'panel', render: () => <DataCell column={NAME} row={{ ...ROW, name: LONG_NAME }} /> },
    arabic: { render: () => <DataCell column={NAME} row={{ ...ROW, name: ARABIC_NAME }} /> },
    'no-data': { render: () => <DataCell column={FOLLOWERS} row={{ ...ROW, followers: null }} /> },
  },
})
