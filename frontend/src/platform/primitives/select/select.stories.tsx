import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { Label } from '@/platform/primitives/label'
import { Select, SelectContent, SelectGroup, SelectIcon, SelectItem, SelectItemIndicator, SelectItemText, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from './select'
import type { SelectProps, SelectTriggerProps } from './select.types'

const KINDS = [{ value: 'post', label: 'Post', icon: 'image' }, { value: 'story', label: 'Story', icon: 'clock' }, { value: 'reel', label: 'Reel', icon: 'play' }, { value: 'carousel', label: 'Carousel', icon: 'layers' }, { value: 'video', label: 'Video', icon: 'imagePlay' }] as const
const Items = () => KINDS.map((k) => (
  <SelectItem key={k.value} value={k.value} disabled={k.value === 'video'}>
    <Glyph icon={k.icon} /><SelectItemText>{k.label}</SelectItemText><SelectItemIndicator><Glyph icon="check" /></SelectItemIndicator>
  </SelectItem>
))
const Kind = ({ id, label, kind, size, invalid, ...props }: SelectProps & Pick<SelectTriggerProps, 'kind' | 'size'> & { id: string; label: string; invalid?: boolean }) => (
  <div className={kind === 'inline' ? 'flex items-center gap-s2' : 'flex w-[14rem] max-w-full flex-col gap-s2'}>
    <Label htmlFor={id}>{label}</Label>
    <Select {...props}>
      <SelectTrigger id={id} kind={kind} size={size} aria-invalid={invalid}><SelectValue placeholder="Choose a kind" /><SelectIcon><Glyph icon="chevronDown" /></SelectIcon></SelectTrigger>
      <SelectContent>
        <SelectGroup><SelectLabel>Pictures</SelectLabel><Items /></SelectGroup>
        <SelectSeparator />
        <SelectItem value="other"><SelectItemText>Something else</SelectItemText><span className="text-small text-ink-3">Say what</span><SelectItemIndicator><Glyph icon="check" /></SelectItemIndicator></SelectItem>
      </SelectContent>
    </Select>
  </div>
)

export default defineStories({
  id: 'primitives/select', layer: 'primitives', covers: [], density: true,
  do: ['Use it for up to seven fixed options.', 'Put the words of an option in SelectItemText: they are what the trigger shows.', 'Name the trigger with a Label.'],
  dont: ['Never for a list from the server or one to search: that is a combobox.', 'Never a caption inside SelectItemText.'],
  stories: {
    default: {
      play: [{ press: 'Enter', expect: 'open=Story' }, { press: 'ArrowDown', expect: 'focus=Carousel' }, { press: 'Enter', expect: 'gone=Story' }, { press: 'Enter', expect: 'open=Carousel' }, { press: 'Escape', expect: 'gone=Story' }],
      render: () => <Kind id="select-kind" label="Kind" defaultValue="reel" />,
    },
    empty: { render: () => <Kind id="select-empty" label="Kind, nothing chosen" /> },
    small: { render: () => <Kind id="select-small" label="Kind, in a toolbar" size="sm" defaultValue="post" /> },
    inline: { render: () => <Kind id="select-inline" label="Kind, in a cell" kind="inline" defaultValue="story" /> },
    invalid: { render: () => <Kind id="select-bad" label="Kind, still needed" invalid /> },
    disabled: { render: () => <div className="flex flex-col gap-s5"><Kind id="select-off" label="Kind" defaultValue="reel" disabled /><Kind id="select-off-empty" label="Kind, nothing chosen" disabled /></div> },
  },
})
