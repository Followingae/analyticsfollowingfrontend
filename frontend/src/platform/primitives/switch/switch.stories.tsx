'use client'
import { useState } from 'react'
import { defineStories } from '@/platform/kit/define'
import { Label } from '@/platform/primitives/label'
import { Switch, SwitchThumb } from './switch'
import type { SwitchProps } from './switch.types'

const Line = ({ id, label, ...props }: SwitchProps & { id: string; label: string }) => <div className="flex items-center gap-s3"><Switch id={id} {...props}><SwitchThumb /></Switch><Label htmlFor={id}>{label}</Label></div>
function Archived() {
  const [on, setOn] = useState(false)
  return (
    <div className="flex flex-col gap-s3">
      <div className="flex w-[18rem] max-w-full items-center justify-between gap-s4"><Label htmlFor="switch-archived">Show archived</Label><Switch id="switch-archived" checked={on} onCheckedChange={setOn}><SwitchThumb /></Switch></div>
      <p className="text-small text-ink-2" role="status">{on ? 'Archived ones are shown' : 'Archived ones are hidden'}</p>
    </div>
  )
}

export default defineStories({
  id: 'primitives/switch', layer: 'primitives', covers: [],
  do: ['Use it for a setting that applies at once.', 'Give it a Label, to its left in a line of settings.', 'Use size sm in a line of a menu.'],
  dont: ['Never for something that waits for Save: that is a checkbox.', 'Never without SwitchThumb inside it.'],
  stories: {
    default: {
      play: [{ press: 'Space', expect: 'text=Archived ones are shown' }, { press: 'Enter', expect: 'text=Archived ones are hidden' }],
      render: () => <Archived />,
    },
    states: {
      render: () => (
        <div className="flex flex-col gap-s3">
          <Line id="switch-off" label="Off" />
          <Line id="switch-on" label="On" defaultChecked />
          <Line id="switch-off-small" label="Off, small" size="sm" />
          <Line id="switch-on-small" label="On, small" size="sm" defaultChecked />
        </div>
      ),
    },
    disabled: {
      render: () => (
        <div className="flex flex-col gap-s3">
          <Line id="switch-off-disabled" label="Off" disabled />
          <Line id="switch-on-disabled" label="On" defaultChecked disabled />
          <Line id="switch-on-small-disabled" label="On, small" size="sm" defaultChecked disabled />
        </div>
      ),
    },
  },
})
