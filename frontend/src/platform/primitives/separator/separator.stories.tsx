import { defineStories } from '@/platform/kit/define'
import { Separator } from './separator'

export default defineStories({
  id: 'primitives/separator', layer: 'primitives', covers: [],
  do: ['Try space first: a line is the second way to keep two things apart.', 'Give it a name only when it says something, such as "Earlier" in a thread.', 'Stands in for components/ui/separator.tsx in the console.'],
  dont: ['Never draw a line with a border class on a row: a list would then end in one.', 'Never colour it: it is the line colour everywhere.'],
  waived: { disabled: 'A line has no state.' },
  stories: {
    default: {
      width: 'panel',
      render: () => (
        <div className="flex flex-col gap-s3 text-body text-ink">
          <p>Summer Launch</p>
          <Separator />
          <p>Autumn range</p>
        </div>
      ),
    },
    vertical: {
      render: () => (
        <div className="flex h-control items-center gap-s3 text-label text-ink">
          <span>Sara Haddad</span>
          <Separator orientation="vertical" className="h-[16px] self-center" />
          <span>Omar Khalil</span>
          <Separator orientation="vertical" className="h-[16px] self-center" />
          <span>Lina Aziz</span>
        </div>
      ),
    },
    named: {
      width: 'panel',
      render: () => (
        <div className="flex flex-col gap-s3 text-body text-ink">
          <p>Sent the brief to Brand Co</p>
          <Separator decorative={false} aria-label="Earlier" />
          <p>Booked Noura Saeed for Thursday</p>
        </div>
      ),
    },
  },
})
