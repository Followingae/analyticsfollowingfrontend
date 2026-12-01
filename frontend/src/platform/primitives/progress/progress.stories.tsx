import { defineStories } from '@/platform/kit/define'
import { Progress, ProgressIndicator } from './progress'

const ROW = 'flex items-center gap-s3'
const COUNT = 'shrink-0 text-caption tabular-nums text-ink-2'

export default defineStories({
  id: 'primitives/progress', layer: 'primitives', covers: [],
  do: ['Give it the count when there is one, and say the count beside it.', 'Give it null when nobody can count, so it claims no share.', 'Name it: "Export", "Payout run".', 'Stands in for components/ui/progress.tsx in the console.'],
  dont: ['Never guess a share to make a bar move.', 'Never use it for a page that is loading: that is a skeleton.'],
  waived: { disabled: 'A bar cannot be pressed, so it cannot be switched off. Stopped work is the failed story.' },
  stories: {
    default: {
      width: 'panel',
      render: () => (
        <div className={ROW}>
          <Progress value={120} max={400} aria-label="Export" getValueLabel={(v, m) => `${v} of ${m}`}><ProgressIndicator /></Progress>
          <span className={COUNT}>120 of 400</span>
        </div>
      ),
    },
    empty: { width: 'panel', render: () => <div className={ROW}><Progress value={0} aria-label="Import"><ProgressIndicator /></Progress><span className={COUNT}>0%</span></div> },
    done: {
      width: 'panel',
      render: () => <div className={ROW}><Progress value={400} max={400} aria-label="Export"><ProgressIndicator className="bg-tone-good-dot" /></Progress><span className={COUNT}>400 of 400</span></div>,
    },
    failed: {
      width: 'panel',
      render: () => <div className={ROW}><Progress value={212} max={400} aria-label="Export"><ProgressIndicator className="bg-tone-bad-dot" /></Progress><span className={COUNT}>Stopped at 212 of 400</span></div>,
    },
    uncounted: { width: 'panel', render: () => <Progress value={null} aria-label="Reading the file"><ProgressIndicator /></Progress> },
    line: { width: 'panel', render: () => <Progress value={80} aria-label="Opening the page" className="h-[2px] rounded-none bg-transparent"><ProgressIndicator className="rounded-none" /></Progress> },
  },
})
