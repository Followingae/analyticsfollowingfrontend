import type { ReactNode } from 'react'
import { defineStories } from '@/platform/kit/define'
import { Slot } from './slot'

/** A part that looks like a pill and lets its child decide which element it is. */
const Pill = ({ children }: { children: ReactNode }) => <Slot className="inline-flex h-control items-center gap-s2 rounded-full border border-line-strong px-s4 text-label text-ink state-layer" data-pill="">{children}</Slot>

export default defineStories({
  id: 'primitives/slot', layer: 'primitives', covers: [],
  do: ['Use it inside core, where a part gives its child an id, a name, a class or a handler without a wrapper around it.', 'Give it exactly one child that is an element.'],
  dont: ['Never offer it to a screen as a prop: a button that goes somewhere takes href.', 'Never give it text or several children: it has no element to put them in.'],
  waived: { disabled: 'A slot has no state of its own: whether its child can be pressed is the child\'s to say.' },
  stories: {
    default: {
      play: [{ press: 'Tab', expect: 'focus=Read the brief' }],
      render: () => (
        <div className="flex flex-wrap items-center gap-s4">
          <Pill><button type="button">Open the brief</button></Pill>
          <Pill><a href="#brief">Read the brief</a></Pill>
        </div>
      ),
    },
  },
})
