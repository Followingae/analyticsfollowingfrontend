'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { ViewerProvider, type Role } from '@/platform/access/viewer'
import type { AnyStoryFile, Stories, Story } from '@/platform/kit/define'
import { makeClient } from '@/platform/data/query'
import { NOW } from '@/platform/kit/fixtures/clock'
import { PORTS } from '@/platform/kit/fixtures/ports'
import { VIEWERS } from '@/platform/kit/fixtures/viewers'
import { FpRoot } from '@/platform/root/root'
import type { Surface } from '@/platform/foundations/scope'
import { know } from '@/platform/state/verb'
import { VERBS } from '@/platform/state/verbs'
import { BRAND_VERBS } from '@/platform/state/verbs.brand'

declare global { interface Window { fpStories?: Readonly<Record<string, Story>>; fpAnswers?: Story['answers']; /** How many reads are on their way. The runner waits until only those are left that a story never answers (fpHeld, counted by the stage's stand-in for the server). */ fpFetching?: () => number; fpHeld?: number; /** What the runner needs of the file besides its stories: the looks it is also drawn in. */ fpModule?: { density: boolean; surfaces: readonly ('review' | 'brief')[] } } }
// In the product each root knows its own verbs. The Kit draws every layer, so it knows them all.
know(VERBS)
know(BRAND_VERBS)
const Draw = ({ of }: { of: () => ReactNode }) => of()
/** The Kit's own client. A read that fails has failed at once: the product tries a failed read twice more, seconds apart, and a story of an error
 *  or of no connection would be looked at, tested and pictured while it still says that it is loading. */
function stillClient() {
  const client = makeClient(), was = client.getDefaultOptions()
  client.setDefaultOptions({ ...was, queries: { ...was.queries, retry: false } })
  return client
}
const WIDTH = { auto: 'w-fit max-w-full', panel: 'w-full max-w-(--fp-w-thread)', fill: 'w-full' } as const
/** One module, every story a labelled cell, nothing around it. A screen, and a story marked alone, is drawn by itself at full size.
 *  The Kit page shows this in an iframe and the tests open it directly, so a person and a test look at the same thing. */
export function Frame({ stories, id, q }: { stories: Stories; id: string; q: URLSearchParams }) {
  const [file, setFile] = useState<AnyStoryFile | null>(null), [client] = useState(stillClient)
  useEffect(() => { window.fpFetching = () => client.isFetching(); return () => { delete window.fpFetching } }, [client])
  const screen = /^(?:screens|brand-screens)\//.test(id), only = q.get('story') ?? (screen ? 'default' : null)
  useEffect(() => {
    let live = true
    void stories[id]?.().then((m) => { if (live) { window.fpStories = m.default.stories; window.fpModule = { density: m.default.density === true, surfaces: m.default.surfaces ?? [] }; window.fpAnswers = only === null ? undefined : structuredClone(m.default.stories[only]?.answers); setFile(m.default) } })
    return () => { live = false }
  }, [stories, id, only])
  const role = (q.get('role') ?? (/^(?:brand|brand-screens)\//.test(id) ? 'brand' : 'founder')) as Role, surface = (q.get('surface') ?? (/^(?:brand|brand-screens)\//.test(id) ? 'review' : 'console')) as Surface
  const cells = Object.entries(file?.stories ?? {}).filter(([name, s]) => (only === null ? !s.alone : name === only)), bare = screen || (only !== null && file?.stories[only]?.alone === true)
  const ready = file ? '' : undefined
  return (
    <FpRoot surface={surface} viewer={VIEWERS[role]} ports={PORTS} client={client} now={NOW} look={{ theme: surface === 'brief' ? 'dark' : q.get('theme') === 'dark' ? 'dark' : 'light', density: q.get('density') === 'compact' ? 'compact' : 'comfortable', calm: q.get('motion') === 'calm' }}>
      {file && only !== null && cells.length === 0 ? <p data-fp-ready="" data-fp-waived="">Waived</p> : null}
      {bare ? cells.map(([name, s]) => <div key={name} data-fp-ready={ready} data-fp-story={name}><Draw of={s.render} /></div>) : (
        <main className="flex flex-col gap-s6 bg-paper p-inset-page" data-fp-ready={ready}>
          <h1 className="text-title">{id.split('/').at(-1)}</h1>
          {cells.flatMap(([name, s]) => (s.roles ?? [role]).map((who) => (
            <section key={`${name} ${who}`} aria-label={s.roles ? `${name}, ${who}` : name} data-fp-story={name} className={WIDTH[s.width ?? 'auto']}>
              <p className="pb-s2 text-caption text-ink-3">{s.roles ? `${name}, ${who}` : name}</p>
              <ViewerProvider viewer={VIEWERS[who]}><Draw of={s.render} /></ViewerProvider>
            </section>
          )))}
        </main>
      )}
    </FpRoot>
  )
}
