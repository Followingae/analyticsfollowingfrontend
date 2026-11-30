import type { ReactNode } from 'react'
import { Glyph, ICON_PX, ICON_STROKE, type IconSize, type IconWeight } from './glyph'
import type { IconKey } from './map'

/* Our own one-colour marks on the 24 grid of the other glyphs. Never a brand's colours. Drawn as a line up to 18 pixels, and filled at 24 inside a disc. */
interface Mark { label: string; line: ReactNode; solid: ReactNode }
const MARKS = {
  whatsapp: {
    label: 'WhatsApp',
    line: <><path d="M3 21l1.6-4.6A9 9 0 1 1 8 19.6z" /><path d="M9.2 8.2c-.9.9-.4 2.8 1.4 4.6s3.700 2.300 4.600 1.400l-1.700-1.700-1 .6c-.7-.4-1.200-.9-1.600-1.600l.6-1z" /></>,
    solid: <path fillRule="evenodd" d="M2.300 21.700l1.700-5.100a9.700 9.700 0 1 1 3.700 3.500zM8.600 7.400c-1.500 1.500-.9 4.100 1.300 6.300s4.800 2.800 6.300 1.300c.5-.5.5-1 .1-1.400l-1.700-1.500c-.4-.3-.8-.3-1.200 0l-.6.5c-.9-.4-1.500-1-1.900-1.900l.5-.6c.3-.4.3-.8 0-1.200L9.900 7.200c-.400-.4-.900-.3-1.300.2z" />,
  },
  instagram: {
    label: 'Instagram',
    line: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M16.900 7.100h.01" /></>,
    solid: <path fillRule="evenodd" d="M7.500 2.500h9a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-9a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5zM12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm0 2a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zm5.200-3.900a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z" />,
  },
  tiktok: {
    label: 'TikTok',
    line: <path d="M14 3v12.500a4.500 4.500 0 1 1-4.500-4.500M14 3c.3 3 2.200 5 5.500 5.200" />,
    solid: <path d="M12.500 2h3.300c.3 2.700 2 4.400 4.700 4.600v3.300c-1.800 0-3.300-.5-4.700-1.400v6.900a6.300 6.300 0 1 1-6.900-6.300v3.500a2.800 2.800 0 1 0 3.600 2.800z" />,
  },
  youtube: {
    label: 'YouTube',
    line: <><rect x="2.500" y="5" width="19" height="14" rx="4.500" /><path d="M10 9.200v5.600l4.800-2.800z" /></>,
    solid: <path fillRule="evenodd" d="M6.500 4.500h11a4.500 4.500 0 0 1 4.500 4.500v6a4.500 4.500 0 0 1-4.500 4.500h-11A4.500 4.500 0 0 1 2 15V9a4.500 4.500 0 0 1 4.500-4.500zM9.800 8.400v7.200l6-3.600z" />,
  },
  snapchat: {
    label: 'Snapchat',
    line: <path d="M12 3c3 0 4.800 2 4.800 5v2.200l1.700-.4c.6 0 .7.8.2 1.100l-1.500.9c.4 2 1.700 3.400 3.800 4.200-.5 1-1.600 1.100-2.700 1.300l-.5 1.400c-1.500-.3-2.300-.1-3.100.6-.8.700-1.600 1.200-2.700 1.200s-1.900-.5-2.700-1.200c-.8-.7-1.600-.9-3.100-.6l-.5-1.400c-1.100-.2-2.200-.3-2.700-1.300 2.100-.8 3.400-2.200 3.800-4.200l-1.500-.9c-.5-.3-.4-1.100.2-1.100l1.700.4V8c0-3 1.800-5 4.800-5z" />,
    solid: <path d="M12 2.300c3.500 0 5.600 2.300 5.600 5.800v1.200l1.100-.3c1.300-.2 1.800 1.600.7 2.300l-1.300.8c.5 1.600 1.700 2.700 3.500 3.400.4.200.5.500.3.900-.5 1.100-1.600 1.500-2.900 1.700l-.4 1.200c-.1.300-.4.500-.8.400-1.500-.2-2.200-.1-3 .6-.9.8-1.800 1.300-2.800 1.300s-1.900-.5-2.800-1.300c-.8-.7-1.500-.8-3-.6-.4.1-.700-.1-.8-.4l-.4-1.200c-1.300-.2-2.400-.6-2.900-1.700-.2-.4-.1-.7.3-.9 1.800-.7 3-1.800 3.500-3.400l-1.300-.8c-1.100-.7-.6-2.500.7-2.300l1.100.3V8.100c0-3.500 2.100-5.800 5.600-5.800z" />,
  },
} as const satisfies Record<string, Mark>
/** The ways that are glyphs of the common set. */
const GLYPHS = { email: { label: 'Email', icon: 'mail' }, platform: { label: 'Platform', icon: 'bell' }, push: { label: 'Push', icon: 'tabletSmartphone' }, phone: { label: 'Phone call', icon: 'phone' }, video: { label: 'Video meeting', icon: 'video' } } as const satisfies Record<string, { label: string; icon: IconKey }>
export type Channel = keyof typeof MARKS | keyof typeof GLYPHS
export const CHANNELS = [...Object.keys(MARKS), ...Object.keys(GLYPHS)] as Channel[]
const isMark = (c: Channel): c is keyof typeof MARKS => Object.hasOwn(MARKS, c)
export const channelLabel = (c: Channel): string => (isMark(c) ? MARKS[c].label : GLYPHS[c].label)

export interface ChannelMarkProps { channel: Channel; size?: IconSize; weight?: IconWeight; /** Its name stands beside it in words, so it is not read twice. */ beside?: true }
/** How something travels, or where a creator lives. It carries the meaning by itself, so it always has its name. */
export function ChannelMark({ channel, size = 'default', weight = 'medium', beside }: ChannelMarkProps) {
  const name = channelLabel(channel), alone = beside ? undefined : name
  if (!isMark(channel)) return <Glyph icon={GLYPHS[channel].icon} size={size} weight={weight} {...(alone === undefined ? {} : { alone })} />
  const px = ICON_PX[size], solid = size === 'hero', look = solid ? { fill: 'currentColor' } : { fill: 'none', stroke: 'currentColor', strokeWidth: ICON_STROKE[weight], strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <span {...(alone === undefined ? { 'aria-hidden': true } : { role: 'img', 'aria-label': alone })} className="inline-flex shrink-0 items-center justify-center">
      <svg viewBox="0 0 24 24" width={px} height={px} aria-hidden focusable="false" {...look}>{solid ? MARKS[channel].solid : MARKS[channel].line}</svg>
    </span>
  )
}
