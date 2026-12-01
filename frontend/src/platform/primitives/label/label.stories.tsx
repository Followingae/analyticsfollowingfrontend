import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { Checkbox, CheckboxIndicator } from '@/platform/primitives/checkbox'
import { Label } from './label'

const FIELD = 'h-field w-full rounded-control border border-line-strong bg-surface px-s3 text-body text-ink disabled:cursor-not-allowed disabled:bg-fill disabled:text-ink-3'
export default defineStories({
  id: 'primitives/label', layer: 'primitives', covers: [],
  do: ['Give every control one: beside it with htmlFor, or around it.', 'Put it after a control that carries peer, so it reads quieter while that control is disabled.'],
  dont: ['Never a placeholder in its place.', 'Never two for one control.'],
  stories: {
    default: {
      play: [{ press: 'Tab', expect: 'focus=label-terms' }],
      render: () => (
        <div className="flex w-[20rem] max-w-full flex-col gap-s5">
          <div className="flex flex-col gap-s2"><Label htmlFor="label-name">Display name</Label><input id="label-name" className={FIELD} defaultValue="Sara Haddad" autoComplete="off" /></div>
          <div className="flex items-center gap-s2"><Checkbox id="label-terms"><CheckboxIndicator><Glyph icon="check" size="glyph" weight="bold" /></CheckboxIndicator></Checkbox><Label htmlFor="label-terms">Send me a copy</Label></div>
        </div>
      ),
    },
    around: { render: () => <Label className="flex items-center gap-s2"><Checkbox defaultChecked><CheckboxIndicator><Glyph icon="check" size="glyph" weight="bold" /></CheckboxIndicator></Checkbox>The whole line answers a press</Label> },
    disabled: {
      render: () => (
        <div className="flex w-[20rem] max-w-full flex-col gap-s5">
          <div className="flex flex-col-reverse gap-s2"><input id="label-off" className={`peer ${FIELD}`} defaultValue="Omar Khalil" disabled /><Label htmlFor="label-off">Display name</Label></div>
          <div className="flex items-center gap-s2"><Checkbox id="label-terms-off" disabled><CheckboxIndicator><Glyph icon="check" size="glyph" weight="bold" /></CheckboxIndicator></Checkbox><Label htmlFor="label-terms-off">Send me a copy</Label></div>
        </div>
      ),
    },
  },
})
