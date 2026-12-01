import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import type { SettingsProps } from './settings.types'
import { Settings } from './settings'
import { SettingsSkeleton } from './settings.skeleton'

const SECTIONS: SettingsProps['sections'] = [{ id: 'hours', label: 'Quiet hours', affects: 'Everybody who is messaged', body: () => <p>Fields</p> }, { id: 'alerts', label: 'Alerts', body: () => <p>Fields</p> }, { id: 'rota', label: 'Duty', body: () => <p>Fields</p> }]
const settings = (sections: SettingsProps['sections'], more: Partial<SettingsProps> = {}) => (
    <Settings title="Message rules" line="When the platform may write to somebody." sections={sections} at={sections[0]?.id ?? ''} onSection={() => undefined}
      affects={{ who: <p>Creators with a phone number</p>, what: <p>Reminders and guides</p>, last: { by: 'Leadership', at: at(-3, '11:20') } }} history={<p>History</p>}
      form={{ dirty: 2, errors: 1, saving: false, save: () => undefined, discard: () => undefined }} {...more} />
  )

export default defineStories({
  id: 'templates/settings', layer: 'templates', covers: ['05:settings-template'],
  waived: {
    error: 'A section that reads something draws its own failure in its own place, and a save that was refused stands in the form. The template holds no read.',
    offline: 'The shell\'s line says the page is offline, and the save bar says the request did not go. What was typed stays where it was.',
    'ten-thousand': 'Settings have a handful of sections. A long list inside one is told in the story of the list that fills it.',
  },
  stories: {
    default: { width: 'fill', render: () => settings(SECTIONS) },
    loading: { width: 'fill', render: () => <SettingsSkeleton sections={3} affects /> },
    saving: { width: 'fill', render: () => settings(SECTIONS, { form: { dirty: 2, errors: 0, saving: true, save: () => undefined, discard: () => undefined } }) },
    empty: { width: 'fill', render: () => settings(SECTIONS, { affects: { who: null, what: null, last: null }, history: undefined, form: { dirty: 0, errors: 0, saving: false, save: () => undefined, discard: () => undefined } }) },
    'no-access': { width: 'fill', render: () => settings(SECTIONS, { form: null }) },
    'one-item': { width: 'fill', render: () => settings(SECTIONS.slice(0, 1)) },
    'long-name': { width: 'fill', render: () => settings(SECTIONS.map((s) => ({ ...s, label: LONG_NAME, affects: LONG_NAME })), { title: LONG_NAME, line: LONG_NAME }) },
    arabic: { width: 'fill', render: () => settings(SECTIONS, { affects: { who: <p dir="auto">{ARABIC_NAME}</p>, what: <p dir="auto">{ARABIC_LINE}</p>, last: { by: 'Leadership', at: at(-3, '11:20') } } }) },
    phone: { width: 'fill', render: () => settings(SECTIONS, { at: 'alerts' }) },
  },
})
