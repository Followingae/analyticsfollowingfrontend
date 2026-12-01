import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible'

const TRIGGER = 'group inline-flex h-control items-center gap-s2 rounded-control px-s2 text-label text-ink state-layer disabled:pointer-events-none disabled:text-ink-3'
const Turn = () => <span className="inline-flex transition-transform dur-fast ease-standard group-data-[state=open]:rotate-90"><Glyph icon="chevronRight" /></span>

export default defineStories({
  id: 'primitives/collapsible', layer: 'primitives', covers: [],
  do: ['Use it for what most people do not need now: advanced options, a "why", the details of an error.', 'Let the trigger say what is under it.', 'Stands in for components/ui/collapsible.tsx in the console.'],
  dont: ['Never hide the only way to do something under it.', 'Never animate its height.'],
  stories: {
    default: {
      width: 'panel',
      play: [{ press: 'Enter', expect: 'text=Posting window' }, { press: 'Enter', expect: 'gone=Posting window' }],
      render: () => (
        <Collapsible className="flex flex-col items-start gap-s2">
          <CollapsibleTrigger className={TRIGGER}><Turn />Advanced options</CollapsibleTrigger>
          <CollapsibleContent className="ps-s5 text-body text-ink-2">Posting window, usage rights and the number of revisions.</CollapsibleContent>
        </Collapsible>
      ),
    },
    open: {
      width: 'panel',
      render: () => (
        <Collapsible defaultOpen className="flex flex-col items-start gap-s2">
          <CollapsibleTrigger className={TRIGGER}><Turn />Why this is asked</CollapsibleTrigger>
          <CollapsibleContent className="ps-s5 text-body text-ink-2">The brief goes to every creator on the list, so the day it is due is shown to all of them.</CollapsibleContent>
        </Collapsible>
      ),
    },
    disabled: {
      width: 'panel',
      render: () => (
        <Collapsible disabled className="flex flex-col items-start gap-s2">
          <CollapsibleTrigger className={TRIGGER}><Turn />Usage rights</CollapsibleTrigger>
          <CollapsibleContent className="ps-s5 text-body text-ink-2">Six months on the brand's own channels.</CollapsibleContent>
        </Collapsible>
      ),
    },
  },
})
