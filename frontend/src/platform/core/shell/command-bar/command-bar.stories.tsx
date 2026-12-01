import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, SARA, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { PORTS } from '@/platform/kit/fixtures/ports'
import type { Command } from '@/platform/shell/modules'
import { CommandBar } from './command-bar'

const PLACES = [{ id: 'creators.all', label: 'All creators', href: '/work/creators', icon: 'userRound', words: ['influencers'] }, { id: 'sell.proposals', label: 'Proposals', href: '/work/proposals', icon: 'fileText' }] as const
const COMMANDS: readonly Command[] = [{ id: 'log', label: 'Log something', icon: 'clipboardList', keys: 'q', run: () => undefined }]

export default defineStories({
  id: 'core/shell/command-bar', layer: 'core', covers: ['02:command-bar'],
  waived: {
    loading: 'It opens with what the device already knows. While the server looks a line runs under the search, which its builder tells with an answer.',
  },
  stories: {
    default: { width: 'panel', render: () => <CommandBar open onClose={() => undefined} at={null} find={PORTS.search} recent={[BRAND_CO, SUMMER_LAUNCH]} commands={COMMANDS} places={PLACES} onGo={() => undefined} /> },
    scoped: { width: 'panel', render: () => <CommandBar open onClose={() => undefined} at={SUMMER_LAUNCH} find={PORTS.search} recent={[]} commands={COMMANDS} places={PLACES} onGo={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <CommandBar open onClose={() => undefined} at={{ ...SUMMER_LAUNCH, name: LONG_NAME }} find={PORTS.search} recent={[{ ...BRAND_CO, name: LONG_NAME }]} commands={[{ id: 'a', label: LONG_NAME, icon: 'send', run: () => undefined }]} places={PLACES} onGo={() => undefined} /> },
    arabic: { width: 'panel', render: () => <CommandBar open onClose={() => undefined} at={null} find={PORTS.search} recent={[{ ...SARA, name: ARABIC_NAME }]} commands={COMMANDS} places={PLACES} onGo={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <CommandBar open onClose={() => undefined} at={null} find={PORTS.search} recent={[]} commands={[]} places={[]} onGo={() => undefined} /> },
    closed: { render: () => <CommandBar open={false} onClose={() => undefined} at={null} find={PORTS.search} recent={[]} commands={[]} places={[]} onGo={() => undefined} /> },
  },
})
