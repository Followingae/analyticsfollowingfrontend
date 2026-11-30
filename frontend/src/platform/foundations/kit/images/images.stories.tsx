import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { ours } from '@/platform/lib/image'
import { initials } from '@/platform/lib/text.pure'

const OURS = [['Our image store', 'Every picture of a creator, a post or a logo. 512 wide, and 1080 where a larger one was made.'], ['Our storage', 'Files behind a signed address that ends after some minutes.'], ['The private file route', 'What somebody attached. Asked for when it is opened, never kept.'], ['This site', 'The logo and the icons it ships with.']] as const
const TRIED = [['/followinglogo.svg', 'a file of this site'], ['/api/platform/v1/files/a/bytes', 'a private file'], ['/api/v1/anything', 'another route of the server'], ['picture.jpg', 'no address at all'], ['//elsewhere.example/a.jpg', 'somebody else']] as const
const NAMES = ['Sara Haddad', 'Yousef Rahman', '\u0644\u064a\u0646\u0627 \u0639\u0632\u064a\u0632']
export default defineStories({
  id: 'foundations/kit/images', layer: 'foundations', covers: ['01:image-source'],
  do: ['Ask ours(), and draw initials when it answers nothing.', 'Give every picture its box, so nothing shifts when it comes.', 'Leave the alternative text empty beside a name.'],
  dont: ['Never an address of a social network: it refuses, and the picture is broken.', 'Never a grey square where a picture is missing.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <section className="flex flex-col gap-s3" aria-labelledby="places"><h2 id="places" className="text-heading">Where a picture may come from</h2><ul className="flex flex-col">{OURS.map(([name, text]) => <li key={name} className="grid grid-cols-1 items-baseline gap-s1 border-b border-line py-s3 md:grid-cols-3"><span className="text-label">{name}</span><span className="text-small text-ink-2 md:col-span-2">{text}</span></li>)}</ul></section>
          <section className="flex flex-col gap-s3" aria-labelledby="answer"><h2 id="answer" className="text-heading">What is drawn</h2><ul className="flex flex-col">{TRIED.map(([u, text]) => <li key={u} className="flex flex-wrap items-center gap-s3 border-b border-line py-s2"><Glyph icon={ours(u) === null ? 'circleMinus' : 'circleCheck'} size="row" /><span className="type-handle w-64 max-w-full truncate text-small">{u}</span><span className="text-small text-ink-2">{`${text}: ${ours(u) === null ? 'initials' : 'the picture'}`}</span></li>)}</ul></section>
          <section className="flex flex-col gap-s3" aria-labelledby="none"><h2 id="none" className="text-heading">No picture</h2><ul className="flex flex-wrap items-center gap-s4">{NAMES.map((n) => <li key={n} className="flex items-center gap-s3 text-body"><span aria-hidden className="media-edge relative inline-flex size-10 items-center justify-center rounded-full bg-fill text-label text-ink-2"><bdi data-fp-user="">{initials(n)}</bdi></span><bdi data-fp-user="">{n}</bdi></li>)}<li className="flex items-center gap-s3 text-body"><span aria-hidden className="media-edge relative inline-flex size-10 items-center justify-center rounded-[25%] bg-fill text-label text-ink-2">B</span>Brand Co</li></ul><p className="text-small text-ink-2">People are round with two letters, organisations are square with one: the shape alone says which it is.</p></section>
          <section className="flex flex-col gap-s3" aria-labelledby="over"><h2 id="over" className="text-heading">Words over a picture</h2><p className="max-w-(--fp-w-measure) text-body text-ink-2">The worst case is a white picture. A figure stands up to 43 percent high, small words up to 24. A chip is white with ink, a disc is ink at half.</p>
            <div className="media-edge relative aspect-[3/4] w-(--fp-w-onpage) overflow-hidden rounded-card bg-(--fp-plate)"><div className="absolute inset-0 photo-scrim" /><span className="absolute start-s3 top-s3 inline-flex h-chip items-center rounded-full bg-on-photo px-s2 text-caption text-on-lime">New</span><span className="absolute end-s3 top-s3 inline-flex size-6 items-center justify-center rounded-full photo-disc"><Glyph icon="imagePlay" size="glyph" alone="Reel" /></span><span className="absolute bottom-[26%] start-s3 figure-l text-on-photo">128K</span><span className="absolute bottom-s3 start-s3 flex flex-col text-on-photo"><span className="text-label">Sara Haddad</span><span className="type-handle text-caption">@sara.haddad</span></span></div></section>
          <section className="flex flex-col gap-s3" aria-labelledby="plate"><h2 id="plate" className="text-heading">A logo</h2><span className="media-edge relative inline-flex size-14 items-center justify-center rounded-[25%] bg-(--fp-plate) text-on-lime"><Glyph icon="store" size="hero" alone="A logo on its plate" /></span><p className="text-small text-ink-2">Its plate is white in both themes, so dark artwork stays readable.</p></section>
        </div>
      ),
    },
  },
})
