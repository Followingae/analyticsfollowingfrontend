import { defineStories } from '@/platform/kit/define'
import { AppShell } from './app-shell'

export default defineStories({
  id: 'core/shell/app-shell', layer: 'core', covers: ['02:app-shell'],
  waived: {
    loading: 'The frame stands at once. The menu and the page draw their own skeletons inside it.',
    'long-name': 'It holds no text of its own.',
    arabic: 'It holds no text of its own.',
    'no-data': 'It holds no data of its own.',
  },
  stories: {
    default: { width: 'fill', render: () => <AppShell sidebar={<p>Sidebar</p>} topBar={<p>Top bar</p>} phoneNav={<p>Phone bar</p>}><p>The page</p></AppShell> },
    focus: { width: 'fill', render: () => <AppShell form="focus" topBar={<p>Back, steps, close</p>}><p>The form</p></AppShell> },
    offline: { width: 'fill', render: () => <AppShell sidebar={<p>Sidebar</p>} topBar={<p>Top bar</p>} banner={<p>You are offline.</p>} rail><p>The page</p></AppShell> },
  },
})
