import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import type { MenuGroup, MenuItem } from '@/platform/shell/nav'
import { Sidebar, SidebarMark, SidebarSkeleton } from './sidebar'

const item = (id: string, name: string, icon: MenuItem['icon'], count: number | null = null, under: readonly MenuItem[] = []): MenuItem => ({ id, name, href: `/work/${id}`, icon, count, current: id === 'creators.all', under })
const GROUPS: readonly MenuGroup[] = [
    { key: 'overview', name: 'Overview', items: [item('today', 'Today', 'house'), item('decisions', 'Decisions', 'badgeCheck', 4), item('log', 'Log', 'clipboardList', 12)] },
    { key: 'creators', name: 'Creators', items: [item('creators', 'Creators', 'userRound', null, [item('creators.all', 'All creators', 'userRound'), item('creators.lists', 'Lists', 'listChecks', 2)])] },
  ]

export default defineStories({
  id: 'core/shell/sidebar', layer: 'core', covers: ['01:sidebar-mark', '02:sidebar'],
  waived: {
    arabic: 'The names of screens are written by us.',
  },
  stories: {
    default: { width: 'panel', render: () => <Sidebar groups={GROUPS} form="full" onRail={() => undefined} home="/work/today" open={['creators']} onOpen={() => undefined} account={<p>Account</p>} /> },
    rail: { render: () => <Sidebar groups={GROUPS} form="rail" onRail={() => undefined} home="/work/today" open={[]} onOpen={() => undefined} copy="Local" /> },
    loading: { width: 'panel', render: () => <SidebarSkeleton /> },
    mark: { render: () => <SidebarMark home="/work/today" copy="Preview" /> },
    'long-name': { width: 'panel', render: () => <Sidebar groups={[{ key: 'overview', name: LONG_NAME, items: [item('today', LONG_NAME, 'house', NINE_DIGITS)] }]} form="full" onRail={() => undefined} home="/work/today" open={[]} onOpen={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <Sidebar groups={GROUPS.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, count: null })) }))} form="sheet" onRail={() => undefined} home="/work/today" open={[]} onOpen={() => undefined} /> },
  },
})
