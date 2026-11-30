import type { ReactNode } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'

const Secondary = ({ children }: { children: ReactNode }) => <button type="button" className="inline-flex h-control items-center gap-s2 rounded-full border border-line bg-surface px-s4 text-label state-layer">{children}</button>
const Primary = ({ children }: { children: ReactNode }) => <button type="button" data-primary="" className="inline-flex h-control items-center gap-s2 rounded-full lime-layer px-s4 text-label">{children}</button>
const Fact = ({ name, children }: { name: string; children: ReactNode }) => <div className="flex flex-col gap-s1"><dt className="text-caption text-ink-3">{name}</dt><dd className="text-body">{children}</dd></div>
const Money = ({ n }: { n: string }) => <span dir="ltr" className="inline-flex items-center gap-[0.12em]"><span aria-hidden className="dirham-sign">{'\u20c3'}</span><span aria-hidden>{n}</span><span className="sr-only">{`${n} dirhams`}</span></span>
const Field = ({ name, value, help }: { name: string; value: string; help: string }) => <label className="flex flex-col gap-s2"><span className="text-label">{name}</span><input defaultValue={value} className="h-field rounded-control border border-line-strong bg-surface px-s3 text-body" /><span className="text-small text-ink-2">{help}</span></label>

export default defineStories({
  id: 'foundations/kit/patterns', layer: 'foundations', covers: [], density: true,
  do: ['Name, state, next step: in this order, at the top of every record.', 'In a queue, what it is, why it waits and the decision stand in one card.', 'A form ends in a bar that says how much changed.'],
  dont: ['Two primary actions in one view.', 'A decision whose reasons are on another page.', 'A save that is far from what was changed.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <section aria-labelledby="record" className="flex flex-col gap-s3"><h2 id="record" className="text-heading">The head of a record</h2>
            <div className="flex flex-col gap-s4 border-b border-line pb-s4">
              <div className="flex flex-wrap items-start gap-s4"><span aria-hidden className="media-edge relative inline-flex size-14 items-center justify-center rounded-[25%] bg-fill text-label text-ink-2">B</span>
                <div className="flex min-w-0 flex-1 flex-col gap-s2"><h3 className="text-title">Summer Launch</h3><div className="flex flex-wrap items-center gap-s3"><span data-wash="" className="inline-flex h-chip items-center gap-s1 rounded-full bg-tone-info-wash px-s2 text-label text-tone-info-ink"><Glyph icon="eye" size="glyph" weight="medium" />In review</span><span className="text-small text-ink-2">Brand Co</span><span className="text-small text-ink-3">With the client, 3 days</span></div></div>
                <div className="flex items-center gap-s2"><Secondary><Glyph icon="link" weight="medium" />Copy link</Secondary><Primary><Glyph icon="bell" weight="medium" />Remind the client</Primary></div></div>
              <dl className="grid grid-cols-2 gap-s4 md:grid-cols-4"><Fact name="Creators">12 of 20</Fact><Fact name="Goes live">Thu 17:00</Fact><Fact name="Owner">Account Manager</Fact><Fact name="Last answer">Yesterday 16:10</Fact></dl>
            </div></section>
          <section aria-labelledby="queue" className="flex flex-col gap-s3"><h2 id="queue" className="text-heading">A card in a queue</h2>
            <article aria-label="Price for Lina Aziz" className="flex max-w-(--fp-w-create) flex-col gap-s4 rounded-card border border-line bg-surface p-inset-panel">
              <div className="flex items-center gap-s3"><span aria-hidden className="media-edge relative inline-flex size-10 items-center justify-center rounded-full bg-fill text-label text-ink-2">LA</span><div className="flex min-w-0 flex-1 flex-col"><span className="text-body font-semibold">Lina Aziz</span><span className="text-small text-ink-2">A new price, prepared by Talent</span></div><span data-wash="" className="inline-flex h-chip items-center rounded-full bg-tone-neutral-wash px-s2 text-label text-tone-neutral-ink">2d</span></div>
              <dl className="grid grid-cols-2 gap-s4 md:grid-cols-3"><Fact name="Reel, before"><Money n="2,000" /></Fact><Fact name="Reel, after"><Money n="2,500" /></Fact><Fact name="Followers">128K</Fact></dl>
              <div className="flex flex-wrap items-center gap-s2"><Primary><Glyph icon="circleCheck" weight="medium" />Approve</Primary><Secondary>Send back</Secondary><Secondary>Reject</Secondary></div>
            </article></section>
          <section aria-labelledby="form" className="flex flex-col gap-s3"><h2 id="form" className="text-heading">A form and its bar</h2>
            <div className="flex max-w-(--fp-w-fields) flex-col gap-s5"><div className="flex flex-col gap-s1"><h3 className="text-body font-semibold">Visit times</h3><p className="text-small text-ink-2">Creators can choose only these.</p></div><Field name="First day" value="Thu 3 Dec" help="Weeks start on Monday." /><Field name="Opens at" value="17:00" help="24-hour, UAE time." />
              <div className="flex items-center gap-s4 rounded-card bg-overlay px-s4 py-s3 shadow-e1"><span className="flex-1 text-small text-ink-2">2 changes</span><Secondary>Discard</Secondary><Primary>Save</Primary></div></div></section>
        </div>
      ),
    },
  },
})
