'use client'

/** /match: Creator Match. Search, open the pack, then four next steps. */
import * as React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ssApi, compactNum, dirhams, SsCreditsError, type MatchQuery, type MatchResult } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { ActionButton, BoosterPack, PaperEnvelope, SelectMenu, ToggleSave, ssToast } from '../mf'
import { creatorCardImage } from '../canvasCards'
import { useIsDark } from '../mf/theme'
import { Avatar, CreditsShort, Icon, ModuleGate, SectionTitle, UpsellCard, handleSsError, useSsInvalidate, Write, useReadOnly } from '../ui'

const GOALS = ['Awareness', 'Sales', 'Content for our page', 'A launch', 'Footfall']
const BUDGETS = ['Under ⃃5K', '⃃5K to ⃃20K', '⃃20K to ⃃50K', 'Over ⃃50K']
const PLACES = ['All UAE', 'Dubai', 'Abu Dhabi', 'Sharjah', 'Saudi Arabia']
const STORE = 'ss-match-last'

export function MatchModule() {
  return <ModuleGate moduleKey="match">{() => <MatchBody />}</ModuleGate>
}

function MatchBody() {
  const params = useSearchParams()
  const invalidate = useSsInvalidate()
  const [q, setQ] = React.useState<MatchQuery>({ goal: GOALS[0], budget_band: BUDGETS[1], location: PLACES[1], niche: '',
    from_mentions: params?.get('from') === 'mentions', from_competitor: params?.get('competitor') })
  const [results, setResults] = React.useState<MatchResult[] | null>(null)
  const [short, setShort] = React.useState<SsCreditsError | null>(null)

  React.useEffect(() => {
    try { const s = sessionStorage.getItem(STORE); if (s) { const v = JSON.parse(s); setResults(v.results); setQ((x) => ({ ...x, ...v.q })) } } catch { /* none kept */ }
  }, [])
  // A view-only login cannot search (a search is a charged write): it sees the team's last one.
  const ro = useReadOnly()
  React.useEffect(() => {
    if (!ro) return
    ssApi.match.last().then((r) => { if (r) setResults(r.results) }).catch(() => { /* nothing kept */ })
  }, [ro])

  const search = async () => {
    try {
      const r = await ssApi.match.search(q)
      setResults(r.results)
      sessionStorage.setItem(STORE, JSON.stringify({ q, results: r.results }))
    } catch (e) { handleSsError(e, setShort) }
    invalidate()
  }

  return (
    <div className="grid gap-8">
      <section className="card grid gap-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[24px] font-bold leading-tight">What do you need creators for?</h2>
            <p className="mt-1 text-[14px] text-[var(--mute)]">We rank active creators in our database by fit, with the reasons. 10 credits a search.</p>
          </div>
          {(q.from_mentions || q.from_competitor) && <span className="chip l">{q.from_mentions ? 'Starting from your mentions' : `Starting from @${q.from_competitor}'s creators`}</span>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Goal"><SelectMenu label="Goal" options={GOALS} value={q.goal} onChange={(v: string) => setQ({ ...q, goal: v })} /></Field>
          <Field label="Budget"><SelectMenu label="Budget" options={BUDGETS} value={q.budget_band} onChange={(v: string) => setQ({ ...q, budget_band: v })} /></Field>
          <Field label="Where"><SelectMenu label="Where" options={PLACES} value={q.location} onChange={(v: string) => setQ({ ...q, location: v })} /></Field>
          <Field label="Niche">
            <input value={q.niche} onChange={(e) => setQ({ ...q, niche: e.target.value })} placeholder="Beauty, food, fitness"
              className="h-11 w-full rounded-full border border-[var(--line)] px-4 text-[15px] outline-none focus:border-[var(--ink)]" />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Write><ActionButton label={results ? 'Search again, 10 credits' : 'Find creators, 10 credits'} busyLabel="Matching" doneLabel="Matched" icon="check" resetAfter={2} onAction={search} /></Write>
          <span className="text-[13px] text-[var(--mute)]">Want prices? Ask us and our team replies within 24 hours, free.</span>
        </div>
        {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
      </section>

      {results && (results.length === 0
        ? <p className="rounded-[24px] bg-[var(--stage)] p-8 text-center text-[16px] text-[var(--mute)]">No active creators fit all of that. Try a wider place or budget.</p>
        : <Results results={results} />)}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="grid gap-1.5"><span className="text-[13px] font-semibold text-[var(--mute)]">{label}</span>{children}</div>
}

function Results({ results }: { results: MatchResult[] }) {
  const router = useRouter()
  const [picked, setPicked] = React.useState<Set<string>>(() => new Set(results.slice(0, 3).map((r) => r.id)))
  const [cards, setCards] = React.useState<string[]>([])
  const [sent, setSent] = React.useState(0)
  const envRef = React.useRef<HTMLDivElement>(null)
  const ids = [...picked]

  const dark = useIsDark()
  React.useEffect(() => {
    let dead = false
    // The rare last card is the best match.
    Promise.all(results.slice(0, 5).map((r, i) => creatorCardImage(r, i, dark))).then((imgs) => { if (!dead) setCards(imgs.reverse()) })
    return () => { dead = true }
  }, [results, dark])

  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })

  return (
    <>
      <section className="stage grid gap-6 p-3 sm:p-6">
        <div className="h-[520px] w-full overflow-hidden rounded-[28px] sm:h-[600px]">{cards.length > 0 && <BoosterPack cards={cards} />}</div>

        <div>
          <SectionTitle title={`${results.length} creators fit`} sub="Tick the ones you want. Your top three are ticked." />
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {results.map((r, i) => (
              <label key={r.id} className={cn('card grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 rounded-[22px] p-4', picked.has(r.id) && 'ring-2 ring-[var(--ink)]')}>
                <Avatar src={r.avatar} name={r.username} size={52} className="row-span-2" />
                <b className="disp truncate text-[16px] font-bold">{i === 0 ? 'Best match' : `@${r.username}`}</b>
                <span className="row-span-2 rounded-full bg-[var(--lime)] px-2.5 py-1 text-[13px] font-bold">{Math.round(r.score)}%</span>
                <small className="truncate text-[13px] text-[var(--mute)]">{[r.niche, r.location, compactNum(r.followers)].filter(Boolean).join(', ')}</small>
                <div className="col-span-3 mt-2 grid gap-1">
                  {i === 0 && <span className="text-[14px] font-semibold">@{r.username}</span>}
                  {r.reasons.slice(0, 3).map((x) => <span key={x} className="flex items-start gap-2 text-[13px] text-[var(--ink2)]"><Icon name="check" className="!size-4 mt-0.5" />{x}</span>)}
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[13px] font-semibold">{r.sell_price_cents != null ? `From ${dirhams(r.sell_price_cents)} a post` : 'Price on request'}</span>
                    <input type="checkbox" checked={picked.has(r.id)} onChange={() => toggle(r.id)} className="size-4 accent-[var(--ink)]" aria-label={`Pick @${r.username}`} />
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Step n={1} title="Shortlist them" line="Saved to your Creators list, free.">
            <Write><ToggleSave key={ids.join()} saveLabel={`Shortlist ${ids.length}`} savedLabel="Shortlisted" count={ids.length}
              onChange={async (on: boolean) => { if (on && ids.length) { try { await ssApi.match.shortlist(ids); ssToast(`${ids.length} creators in your Lists`) } catch { ssToast('Could not shortlist') } } }} /></Write>
          </Step>
          <Step n={2} title="Get pricing" line="We reply with prices in 24 hours. Free.">
            <Write><ActionButton label="Request pricing" busyLabel="Sending" doneLabel="Request sent" icon="send" resetAfter={4}
              onAction={async () => {
                if (!ids.length) { ssToast('Tick at least one creator'); throw new Error('none') }
                try { await ssApi.match.pricingRequest(ids) } catch (e) { handleSsError(e) }
                setSent((n) => n + 1)
                setTimeout(() => envRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300)
                ssToast('Pricing request sent. Our quote in 24 hours.')
              }} /></Write>
          </Step>
          <Step n={3} title="Draft the brief" line="Written from your report and plan. 20 credits.">
            <Write><ActionButton label="Draft the brief" busyLabel="Writing" doneLabel="Brief ready" icon="check" resetAfter={0}
              onAction={async () => {
                let id = ''
                try { id = (await ssApi.briefs.draft({ creator_ids: ids })).id } catch (e) { handleSsError(e) }
                router.push(`/briefs?id=${encodeURIComponent(id)}`)
              }} /></Write>
          </Step>
          <Step n={4} title="Book, or hand it to us" line="Run it yourself, or we run it end to end." lime>
            <div className="flex flex-wrap gap-2">
              <ActionButton label="Book" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={() => router.push('/campaigns')} />
              <Write><ActionButton label="Have us run it" busyLabel="Sending" doneLabel="Sent to our team" icon="send" tone="light" resetAfter={0}
                onAction={async () => { try { await ssApi.upsell('pricing_request', { creator_ids: ids, ask: 'managed' }) } catch (e) { handleSsError(e) } }} /></Write>
            </div>
          </Step>
        </div>

        <div ref={envRef} className={cn('h-[360px] w-full sm:h-[400px]', !sent && 'hidden')}>
          <PaperEnvelope heading="Pricing request sent" names={`${ids.length} creator${ids.length === 1 ? '' : 's'}`} playKey={sent} />
        </div>
      </section>

      {sent > 0 && (
        <section className="grid gap-4 md:grid-cols-2">
          <UpsellCard moment="pricing_request" eyebrow="After a pricing request" icon="mail" title="Want us to run this campaign?"
            line="We book, brief, chase and report." cta="Get a Managed quote" doneLabel="Quote requested" payload={{ creator_ids: ids }} />
        </section>
      )}
    </>
  )
}

function Step({ n, title, line, lime, children }: { n: number; title: string; line: string; lime?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn('grid content-start gap-3 rounded-[24px] p-5', lime ? 'bg-[var(--lime)]' : 'card')}>
      <em className={cn('text-[12px] font-bold not-italic', lime ? 'text-[var(--ink2)]' : 'text-[var(--mute)]')}>Step {n}</em>
      <h3 className="text-[20px] font-bold leading-[1.15]">{title}</h3>
      <p className={cn('text-[14px]', lime ? 'text-[var(--ink2)]' : 'text-[var(--mute)]')}>{line}</p>
      {children}
    </div>
  )
}
