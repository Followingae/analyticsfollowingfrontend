import { Glyph } from '@/platform/icons/glyph'
import type { IconKey } from '@/platform/icons/map'
import { defineStories } from '@/platform/kit/define'

interface Tone { name: string; means: string; icon: IconKey; word: string; dot: string; wash: string; ink: string }
const TONES: readonly Tone[] = [
  { name: 'neutral', means: 'Nothing to say about it', icon: 'circleMinus', word: 'Draft', dot: 'bg-tone-neutral-dot', wash: 'bg-tone-neutral-wash', ink: 'text-tone-neutral-ink' },
  { name: 'info', means: 'On its way, with somebody', icon: 'eye', word: 'In review', dot: 'bg-tone-info-dot', wash: 'bg-tone-info-wash', ink: 'text-tone-info-ink' },
  { name: 'good', means: 'Done, or as it should be', icon: 'circleCheck', word: 'Approved', dot: 'bg-tone-good-dot', wash: 'bg-tone-good-wash', ink: 'text-tone-good-ink' },
  { name: 'warn', means: 'Somebody has to look', icon: 'triangleAlert', word: 'Changes needed', dot: 'bg-tone-warn-dot', wash: 'bg-tone-warn-wash', ink: 'text-tone-warn-ink' },
  { name: 'bad', means: 'Late, failed or refused', icon: 'circleAlert', word: '2d late', dot: 'bg-tone-bad-dot', wash: 'bg-tone-bad-wash', ink: 'text-tone-bad-ink' },
]
const Theme = ({ theme }: { theme: 'light' | 'dark' }) => (
  <section data-surface="console" data-fp-theme={theme} aria-label={theme === 'light' ? 'Light' : 'Dark'} className="flex min-w-0 flex-1 flex-col gap-s4 rounded-card border border-line bg-surface p-inset-panel text-ink">
    <h2 className="text-heading">{theme === 'light' ? 'Light' : 'Dark'}</h2>
    <ul className="flex flex-col">{TONES.map((t) => (
      <li key={t.name} className="flex flex-wrap items-center gap-s4 border-b border-line py-s3">
        <span className="flex w-40 flex-col"><span className="text-label">{t.name}</span><span className="text-caption text-ink-3">{t.means}</span></span>
        <span className={`size-2 rounded-full ${t.dot}`} /><span className={`size-8 rounded-control ${t.wash}`} />
        <span data-wash="" className={`inline-flex h-chip items-center gap-s1 rounded-full px-s2 text-label ${t.wash} ${t.ink}`}><Glyph icon={t.icon} size="glyph" weight="medium" />{t.word}</span>
        <span className={`inline-flex items-center gap-s2 text-label ${t.ink}`}><span className={`size-2 rounded-full ${t.dot}`} />{t.word}</span>
      </li>
    ))}</ul>
  </section>
)
export default defineStories({
  id: 'foundations/kit/tones', layer: 'foundations', covers: ['01:tones'],
  do: ['A tone comes from a state map, so the same state is the same everywhere.', 'A tone always stands beside its word.'],
  dont: ['Never chosen on a screen.', 'Never changed by hover: the layer does that.', 'Never lime: waiting for you is a dot, not a tone.'],
  stories: { default: { width: 'fill', render: () => <div className="flex flex-col gap-s5 xl:flex-row"><Theme theme="light" /><Theme theme="dark" /></div> } },
})
