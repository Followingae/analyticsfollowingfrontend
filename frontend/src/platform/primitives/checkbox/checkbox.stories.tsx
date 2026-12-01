'use client'
import { useState, type ReactNode } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { Label } from '@/platform/primitives/label'
import { Checkbox, CheckboxIndicator } from './checkbox'
import type { CheckboxProps } from './checkbox.types'

const Box = (props: CheckboxProps) => <Checkbox {...props}><CheckboxIndicator><Glyph icon="check" size="glyph" weight="bold" /></CheckboxIndicator></Checkbox>
const Line = ({ id, label, ...props }: CheckboxProps & { id: string; label: ReactNode }) => <div className="flex items-center gap-s2"><Box id={id} {...props} /><Label htmlFor={id}>{label}</Label></div>
function Consent() {
  const [on, setOn] = useState(false)
  return (
    <div className="flex flex-col gap-s3">
      <div className="flex items-center gap-s2"><Box id="checkbox-consent" checked={on} onCheckedChange={(v) => setOn(v === true)} /><Label htmlFor="checkbox-consent">I agree to the terms</Label></div>
      <p className="text-small text-ink-2" role="status">{on ? 'Agreed to the terms' : 'Nothing is agreed yet'}</p>
    </div>
  )
}
const ROWS = [{ id: 'sara', name: 'Sara Haddad', on: true }, { id: 'omar', name: 'Omar Khalil', on: false }, { id: 'lina', name: 'Lina Aziz', on: true }] as const

export default defineStories({
  id: 'primitives/checkbox', layer: 'primitives', covers: [], density: true,
  do: ['Give it a Label beside it or around it: the label is part of what answers a press.', 'Pass the check as the child of CheckboxIndicator; the bar of indeterminate is drawn by itself.', 'Use kind row in a table, where the whole 40 pixels answer.'],
  dont: ['Never for something that applies at once: that is a switch.', 'Never without a name.'],
  stories: {
    default: {
      play: [{ press: 'Space', expect: 'text=Agreed to the terms' }, { press: 'Space', expect: 'text=Nothing is agreed yet' }],
      render: () => <Consent />,
    },
    states: {
      render: () => (
        <div className="flex flex-col gap-s3">
          <Line id="checkbox-off" label="Unchecked" />
          <Line id="checkbox-on" label="Checked" defaultChecked />
          <Line id="checkbox-some" label="Some of them" checked="indeterminate" />
          <Line id="checkbox-bad" label="Needed before you go on" aria-invalid />
        </div>
      ),
    },
    row: {
      render: () => (
        <ul className="flex w-[18rem] max-w-full flex-col rounded-card border border-line bg-surface">
          {ROWS.map((r) => <li key={r.id} className="flex h-row items-center gap-s3 border-b border-line px-cell last:border-b-0"><Box kind="row" defaultChecked={r.on} aria-label={`Select ${r.name}`} /><span className="text-cell">{r.name}</span></li>)}
        </ul>
      ),
    },
    disabled: {
      render: () => (
        <div className="flex flex-col gap-s3">
          <Line id="checkbox-off-disabled" label="Unchecked" disabled />
          <Line id="checkbox-on-disabled" label="Checked" defaultChecked disabled />
          <Line id="checkbox-some-disabled" label="Some of them" checked="indeterminate" disabled />
        </div>
      ),
    },
  },
})
