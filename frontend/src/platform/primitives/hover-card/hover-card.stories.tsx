'use client'
import { defineStories } from '@/platform/kit/define'
import { HoverCard, HoverCardContent, HoverCardTrigger } from './hover-card'

const LINK = 'rounded-control text-body font-medium text-ink underline underline-offset-4'
const FACTS = [['Size', 'Micro'], ['City', 'Dubai'], ['Last booking', 'Summer Launch'], ['Owner', 'Talent']] as const

function Card({ name, line, open }: { name: string; line: string; open?: boolean }) {
  return (
    <HoverCard open={open}>
      <HoverCardTrigger href="#creator" className={LINK}>{name}</HoverCardTrigger>
      <HoverCardContent align="start">
        <div className="flex flex-col gap-s3">
          <div className="flex items-center gap-s3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-fill text-label text-ink-2">LA</span>
            <div className="flex min-w-0 flex-col"><span className="text-body font-semibold"><bdi>{name}</bdi></span><span className="text-small text-ink-2" dir="auto" data-fp-user="">{line}</span></div>
          </div>
          <dl className="flex flex-col">{FACTS.map(([k, v]) => <div key={k} className="flex min-h-9 items-center justify-between gap-s3 border-t border-line text-small"><dt className="text-ink-3">{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
const Page = ({ name, line }: { name: string; line: string }) => (
  <main className="flex min-h-dvh flex-col gap-s4 bg-paper p-inset-page"><h1 className="text-title">A card, open</h1><p className="text-body text-ink-2">Booked for the Summer Launch: <Card open name={name} line={line} /></p></main>
)

export default defineStories({
  id: 'primitives/hover-card', layer: 'primitives', covers: [],
  waived: { disabled: 'A card that opens by itself has no disabled form: where a person may not see the record, the name is plain text and no card stands behind it.' },
  do: ['Give it to a link: the card opens when the link takes the focus, too.', 'Keep the card at its final size while it loads, so it does not grow under the pointer.', 'Show in it only what the page behind the link shows as well.'],
  dont: ['Never hold in it what can be reached in no other way: a finger cannot hover, and a screen reader does not find the card.', 'Never a form in a card.'],
  stories: {
    default: {
      play: [{ press: 'Shift', expect: 'open=Last booking' }, { press: 'Escape', expect: 'gone=Last booking' }],
      render: () => <p className="text-body text-ink-2">Booked for the Summer Launch: <Card name="Lina Aziz" line="Food and family in Dubai" /></p>,
    },
    open: { alone: true, render: () => <Page name="Lina Aziz" line="Food and family in Dubai" /> },
    long: { alone: true, render: () => <Page name="Noura Saeed of the long family name that does not fit on a line" line={'طعام وعائلة في دبي'} /> },
  },
})
