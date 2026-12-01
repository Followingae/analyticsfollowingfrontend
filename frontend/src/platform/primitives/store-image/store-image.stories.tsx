import { defineStories } from '@/platform/kit/define'
import { PLATES, PLATE_NAMES } from '@/platform/kit/fixtures/plates'
import { StoreImage } from './store-image'

const SIZES = ['size-[20px]', 'size-[24px]', 'size-[32px]', 'size-[40px]', 'size-[56px]', 'size-[72px]', 'size-[96px]'] as const
const ROW = 'flex flex-wrap items-center gap-s4'
const NOTE = 'text-small text-ink-2'
const ARABIC = 'نورة سعيد'
/** Bytes that say they are a picture and are none: an address of ours that fails, without asking anybody. */
const BROKEN = 'data:image/png;base64,AAAA'

export default defineStories({
  id: 'primitives/store-image', layer: 'primitives', covers: [],
  do: ['Give it whatever address the server sent: it decides whether it may be drawn.', 'Size the box with a class, and give it the name, so there is something to see before and without the picture.', 'Leave alt empty beside a name that already says who it is.', 'Stands in for the picture and the fallback of components/ui/avatar.tsx in the console.'],
  dont: ['Never write a picture element anywhere else.', 'Never draw an address of a social network: it is refused here and the initials stay.', 'Never wait for a picture with a spinner.'],
  waived: { disabled: 'A picture cannot be pressed, so it cannot be switched off.' },
  stories: {
    default: {
      render: () => (
        <div className={ROW}>
          <StoreImage src={PLATES[2]} alt="" name="Sara Haddad" form="person" className="size-[72px]" />
          <StoreImage src={PLATES[3]} alt="" name="Brand Co" form="organisation" className="size-[72px]" />
          <StoreImage src={PLATES[0]} alt={PLATE_NAMES[0]} className="aspect-[4/5] w-[160px] rounded-card" />
        </div>
      ),
    },
    initials: {
      render: () => (
        <div className={ROW}>
          <StoreImage src={null} alt="" name="Sara Haddad" form="person" className="size-[56px]" />
          <StoreImage src={null} alt="" name="Omar Khalil" form="person" className="size-[56px]" />
          <StoreImage src={null} alt="" name={ARABIC} form="person" className="size-[56px]" />
          <StoreImage src={null} alt="" name="Brand Co" form="organisation" className="size-[56px]" />
          <StoreImage src={null} alt="" name="Summer Launch" form="organisation" className="size-[56px]" />
        </div>
      ),
    },
    sizes: {
      render: () => (
        <div className="flex flex-col gap-s4">
          <div className={ROW}>{SIZES.map((size) => <StoreImage key={size} src={null} alt="" name="Lina Aziz" form="person" className={size} />)}</div>
          <div className={ROW}>{SIZES.map((size) => <StoreImage key={size} src={PLATES[2]} alt="" name="Lina Aziz" form="person" className={size} />)}</div>
          <div className={ROW}>{SIZES.map((size) => <StoreImage key={size} src={null} alt="" name="Brand Co" form="organisation" className={size} />)}</div>
        </div>
      ),
    },
    refused: {
      render: () => (
        <div className="flex flex-col gap-s3">
          <div className={ROW}>
            <StoreImage src="https://example.com/photo.jpg" alt="Yousef Rahman" name="Yousef Rahman" form="person" className="size-[56px]" />
            <StoreImage src="https://example.com/post.jpg" alt="A post by Yousef Rahman" className="aspect-square w-[120px] rounded-card" />
          </div>
          <p className={NOTE}>An address that is not ours is never put into the page. The initials stay, and a plain picture is its fill.</p>
        </div>
      ),
    },
    failed: {
      render: () => (
        <div className="flex flex-col gap-s3">
          <div className={ROW}>
            <StoreImage src={BROKEN} alt="Noura Saeed" name="Noura Saeed" form="person" className="size-[56px]" />
            <StoreImage src={BROKEN} alt="The logo of Brand Co" name="Brand Co" form="organisation" className="size-[56px]" />
          </div>
          <p className={NOTE}>A picture of ours that does not arrive leaves what was behind it, and the box takes its words.</p>
        </div>
      ),
    },
    fit: {
      render: () => (
        <div className={ROW}>
          <StoreImage src={PLATES[4]} alt={PLATE_NAMES[4]} className="aspect-square w-[160px] rounded-card" />
          <StoreImage src={PLATES[4]} alt={PLATE_NAMES[4]} fit="contain" className="aspect-square w-[160px] rounded-card" />
          <StoreImage src={PLATES[5]} alt={PLATE_NAMES[5]} className="aspect-[9/16] w-[120px] rounded-card" />
        </div>
      ),
    },
  },
})
