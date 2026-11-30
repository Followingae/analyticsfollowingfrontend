import type { ReactNode } from 'react'
import { defineStories } from '@/platform/kit/define'

const Row = ({ name, value, children }: { name: string; value: string; children: ReactNode }) => (
  <li className="grid grid-cols-1 items-center gap-s2 border-b border-line py-s2 sm:grid-cols-3"><span className="type-handle text-label">{name}</span><span className="type-handle text-small text-ink-3">{value}</span><span className="flex min-w-0">{children}</span></li>
)
const LIST: readonly (readonly [name: string, value: string, drawn: ReactNode])[] = [
  ['bg-surface', '--fp-surface', <span key="a" className="h-6 w-24 rounded-control border border-line bg-surface" />],
  ['bg-tone-good-wash', '--fp-tone-good-wash', <span key="b" className="h-6 w-24 rounded-control bg-tone-good-wash" />],
  ['text-ink-3', '--fp-ink-3', <span key="c" className="text-body text-ink-3">Ink three</span>],
  ['text-title', '--fp-text-title, --fp-lh-title', <span key="d" className="text-title">Title</span>],
  ['figure-l', 'a step with tabular digits', <span key="e" className="figure-l">12.5K</span>],
  ['text-cell', '--fp-text-cell, by density', <span key="f" className="text-cell">A cell</span>],
  ['p-s4', '--fp-s4', <span key="g" className="rounded-control bg-fill p-s4 text-caption">Sixteen</span>],
  ['h-row', '--fp-row-h, by density and touch', <span key="h" className="flex h-row w-24 items-center justify-center rounded-control bg-fill text-caption">A row</span>],
  ['rounded-card', '--fp-r-card', <span key="i" className="h-12 w-24 rounded-card border border-line bg-surface" />],
  ['shadow-e2', '--fp-e2', <span key="j" className="h-12 w-24 rounded-card bg-overlay shadow-e2" />],
  ['lime-layer', 'a fill with its ink, hover and press', <span key="k" data-primary="" className="inline-flex h-control items-center rounded-full lime-layer px-s4 text-label">Save</span>],
  ['w-(--fp-w-summary)', '--fp-w-summary, a measure', <span key="l" className="h-2 w-(--fp-w-summary) max-w-full rounded-full bg-fill" />],
]
const RULES = ['A name is registered once and its value is always a custom property of the scope, so outside of it a utility computes to nothing.', 'Every value is said twice, for light and for dark, and has its contrast pair.', 'The joiner of classes knows every name, so a size and a colour never drop each other.', 'A new token is a line in three files, a pair, a story, and nothing in a component.', 'A component that needs a value that does not exist asks for it and never types it.']
export default defineStories({
  id: 'foundations/kit/registration', layer: 'foundations', covers: ['01:theme-registration'],
  do: ['Write the name of the role.', 'Set a custom property on an empty leaf when a value changes often.'],
  dont: ['Never register a breakpoint or a one-word utility.', 'Never set a variable on an ancestor from hover or focus.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s6">
          <ul className="flex flex-col">{LIST.map(([name, value, drawn]) => <Row key={name} name={name} value={value}>{drawn}</Row>)}</ul>
          <ol className="flex max-w-(--fp-w-measure) list-decimal flex-col gap-s2 ps-s5 text-body text-ink-2">{RULES.map((r) => <li key={r}>{r}</li>)}</ol>
        </div>
      ),
    },
  },
})
