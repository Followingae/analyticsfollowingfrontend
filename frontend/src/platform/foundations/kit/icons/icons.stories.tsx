import { ENTITY_ICON, ENTITY_LABEL } from '@/platform/icons/entity'
import { Glyph, ICON_PX, ICON_STROKE, type IconSize, type IconWeight } from '@/platform/icons/glyph'
import { ICON_KEYS } from '@/platform/icons/map'
import { ChannelMark, channelLabel, CHANNELS } from '@/platform/icons/marks'
import { defineStories } from '@/platform/kit/define'
import { KINDS } from '@/platform/lib/entity'

const SIZES = Object.keys(ICON_PX) as IconSize[], WEIGHTS = Object.keys(ICON_STROKE) as IconWeight[]
const WHERE: Readonly<Record<IconSize, string>> = { glyph: 'In chips and captions', row: 'In rows and cells', default: 'In buttons and menus', tile: 'In a disc of 40', hero: 'In a disc of 56' }
export default defineStories({
  id: 'foundations/kit/icons', layer: 'foundations', covers: ['01:icon-sizes', '01:icon-map', '01:channel-marks'],
  do: ['Name a glyph by its key. A state, a verb and a kind already have theirs.', 'Match its weight to the words beside it.', 'Give it a name when it stands alone.'],
  dont: ['No glyph by its file, no size in between, no colour of its own.', 'Never a glyph of a kind inside its own list.', 'Never mirrored.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <section className="flex flex-col gap-s4" aria-labelledby="sizes"><h2 id="sizes" className="text-heading">Sizes and weights</h2><ul className="flex flex-col">{SIZES.map((s) => <li key={s} className="flex items-center gap-s5 border-b border-line py-s3"><span className="w-20 text-label">{s}</span><span className="w-8 text-small tabular-nums">{ICON_PX[s]}</span>{WEIGHTS.map((w) => <Glyph key={w} icon="megaphone" size={s} weight={w} />)}<span className="text-small text-ink-2">{WHERE[s]}</span></li>)}</ul></section>
          <section className="flex flex-col gap-s4" aria-labelledby="channels"><h2 id="channels" className="text-heading">Channels</h2><ul className="grid grid-cols-2 gap-s3 md:grid-cols-5">{CHANNELS.map((c) => <li key={c} className="flex items-center gap-s3 text-label"><ChannelMark channel={c} size="row" beside /><ChannelMark channel={c} size="tile" beside /><ChannelMark channel={c} size="hero" beside />{channelLabel(c)}</li>)}</ul></section>
          <section className="flex flex-col gap-s4" aria-labelledby="kinds"><h2 id="kinds" className="text-heading">Kinds</h2><ul className="grid grid-cols-2 gap-s3 md:grid-cols-4">{KINDS.map((k) => <li key={k} className="flex items-center gap-s3 text-label"><Glyph icon={ENTITY_ICON[k]} weight="medium" />{ENTITY_LABEL[k]}</li>)}</ul></section>
          <section className="flex flex-col gap-s4" aria-labelledby="all"><h2 id="all" className="text-heading">{`All ${ICON_KEYS.length}`}</h2><ul className="grid grid-cols-2 gap-s3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">{ICON_KEYS.map((k) => <li key={k} className="flex min-w-0 items-center gap-s2"><Glyph icon={k} /><span className="truncate text-caption text-ink-2">{k}</span></li>)}</ul></section>
        </div>
      ),
    },
  },
})
