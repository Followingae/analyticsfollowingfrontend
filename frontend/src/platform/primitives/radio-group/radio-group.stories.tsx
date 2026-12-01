import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { Label } from '@/platform/primitives/label'
import { RadioGroup, RadioGroupCard, RadioGroupCheck, RadioGroupIndicator, RadioGroupItem } from './radio-group'

const VIEWS = [{ value: 'grid', label: 'Grid' }, { value: 'table', label: 'Table' }, { value: 'board', label: 'Board' }] as const
const WAYS = [{ value: 'email', label: 'By email', line: 'A copy goes to your inbox' }, { value: 'phone', label: 'By phone', line: 'We call you on a working day' }, { value: 'visit', label: 'In person', line: 'You come by the office' }] as const
const Dot = ({ id, value, label, disabled }: { id: string; value: string; label: string; disabled?: boolean }) => (
  <div className="flex items-center gap-s2"><RadioGroupItem id={id} value={value} disabled={disabled}><RadioGroupIndicator /></RadioGroupItem><Label htmlFor={id}>{label}</Label></div>
)
const Cards = ({ name, disabled }: { name: string; disabled?: boolean }) => (
  <RadioGroup kind="cards" defaultValue="email" aria-label={name} disabled={disabled} className="w-[36rem] max-w-full">
    {WAYS.map((w) => (
      <RadioGroupCard key={w.value} value={w.value}>
        <span className="font-semibold">{w.label}</span><span className="text-small text-ink-2 group-disabled/radio:text-ink-3">{w.line}</span>
        <RadioGroupCheck><Glyph icon="check" size="glyph" weight="bold" /></RadioGroupCheck>
      </RadioGroupCard>
    ))}
  </RadioGroup>
)

export default defineStories({
  id: 'primitives/radio-group', layer: 'primitives', covers: [],
  do: ['Name the group with aria-label or aria-labelledby.', 'Give every circle a Label beside it.', 'Use cards for a choice that changes what follows.'],
  dont: ['Never for a preference as cards.', 'Never more than one group for one question.'],
  stories: {
    default: {
      play: [{ press: 'ArrowDown', expect: 'focus=radio-list-table' }, { press: 'ArrowDown', expect: 'focus=radio-list-board' }],
      render: () => <RadioGroup defaultValue="grid" aria-label="How the list is shown">{VIEWS.map((v) => <Dot key={v.value} id={`radio-list-${v.value}`} value={v.value} label={v.label} />)}</RadioGroup>,
    },
    inline: { render: () => <RadioGroup kind="inline" orientation="horizontal" defaultValue="table" aria-label="How the list is shown, in a line">{VIEWS.map((v) => <Dot key={v.value} id={`radio-inline-${v.value}`} value={v.value} label={v.label} />)}</RadioGroup> },
    cards: { width: 'panel', play: [{ press: 'ArrowRight', expect: 'focus=By phone' }], render: () => <Cards name="How you hear from us" /> },
    invalid: { render: () => <RadioGroup aria-label="A choice that is still needed" aria-invalid>{VIEWS.slice(0, 2).map((v) => <Dot key={v.value} id={`radio-bad-${v.value}`} value={v.value} label={v.label} />)}</RadioGroup> },
    disabled: {
      width: 'panel',
      render: () => (
        <div className="flex flex-col gap-s5">
          <RadioGroup defaultValue="grid" aria-label="One option is closed">{VIEWS.map((v) => <Dot key={v.value} id={`radio-one-${v.value}`} value={v.value} label={v.label} disabled={v.value === 'board'} />)}</RadioGroup>
          <RadioGroup defaultValue="table" aria-label="The whole group is closed" disabled>{VIEWS.map((v) => <Dot key={v.value} id={`radio-all-${v.value}`} value={v.value} label={v.label} />)}</RadioGroup>
          <Cards name="Cards that are closed" disabled />
        </div>
      ),
    },
  },
})
