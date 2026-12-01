'use client'
import { useState, type ReactNode } from 'react'
import { defineStories } from '@/platform/kit/define'
import { NumberRoll, NumberRollGroup } from './number-roll'

const STEPS = [12_000, 12_450, 9_800, 125_000, 0] as const
const COMPACT = { notation: 'compact', maximumFractionDigits: 1 } as const
const press = 'inline-flex h-control w-fit items-center rounded-full border border-line px-s4 text-label state-layer'
/** A figure that goes through fixed values, one per press, so every look of the page is the same. */
function Steps({ children }: { children: (value: number) => ReactNode }) {
  const [at, setAt] = useState(0), value = STEPS[at % STEPS.length] ?? 0
  return (
    <div className="flex flex-col gap-s3">
      {children(value)}
      <button type="button" className={press} onClick={() => setAt((n) => n + 1)}>Next value</button>
    </div>
  )
}
export default defineStories({
  id: 'primitives/number-roll', layer: 'primitives', covers: [],
  do: ['Give it the number, and how it is written as format and locales.', 'Put a sign that must stay still, such as the Dirham sign, beside it as its own element.', 'Wrap numbers that change in the same draw in one group.'],
  dont: ['Never roll a figure in a table cell or at the smallest step: a table would shimmer.', 'Never give it a text. A value that is unknown is not drawn.', 'Never type a duration: the three timings are the tokens.', 'Never stand it at the very edge of a box that scrolls sideways: the fading edge of its wheels reaches half an em beyond the digits.'],
  stories: {
    default: { width: 'panel', render: () => <Steps>{(value) => <p className="figure-l"><NumberRoll value={value} locales="en-GB" /></p>}</Steps> },
    disabled: { width: 'panel', render: () => <Steps>{(value) => <p className="figure-l"><NumberRoll value={value} locales="en-GB" animated={false} /></p>}</Steps> },
    compact: { width: 'panel', render: () => <Steps>{(value) => <p className="figure-m"><NumberRoll value={value * 100} locales="en-GB" format={COMPACT} /></p>}</Steps> },
    group: {
      width: 'panel',
      render: () => (
        <Steps>{(value) => (
          <NumberRollGroup>
            <dl className="flex gap-s6">
              <div><dt className="text-caption text-ink-3">Reach</dt><dd className="figure-m"><NumberRoll value={value} locales="en-GB" /></dd></div>
              <div><dt className="text-caption text-ink-3">Engaged</dt><dd className="figure-m"><NumberRoll value={value / 1_000_000} locales="en-GB" format={{ style: 'percent', maximumFractionDigits: 1 }} /></dd></div>
            </dl>
          </NumberRollGroup>
        )}</Steps>
      ),
    },
  },
})
