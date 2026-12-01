import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { VisuallyHidden } from './visually-hidden'

export default defineStories({
  id: 'primitives/visually-hidden', layer: 'primitives', covers: [],
  do: ['Say in words what a glyph, a dot or a colour says to the eye.', 'Put the numbers of a chart behind it as a table.'],
  dont: ['Never hide words a person who sees would also need.', 'Never put a control inside it: it could be focused and not be seen.'],
  waived: { disabled: 'Hidden words have no state: they are read or they are not there.' },
  stories: {
    default: {
      render: () => (
        <div className="flex flex-col gap-s3">
          <p className="flex items-center gap-s2 text-body text-ink"><Glyph icon="alarmClock" /><VisuallyHidden>Late: </VisuallyHidden>Due Thu 17:00</p>
          <p className="text-small text-ink-2">A screen reader says "Late: Due Thu 17:00". The eye has the clock.</p>
        </div>
      ),
    },
  },
})
