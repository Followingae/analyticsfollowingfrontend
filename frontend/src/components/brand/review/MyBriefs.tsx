'use client'

/** A brand's own briefs with their state, and New brief. New brief makes a brief and opens the same form the brief link uses. */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, FileText, Loader2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { brandReviewApi, type BriefState, type MyBrief } from '@/services/brandReviewApi'

const STATE: Record<BriefState, { label: string; tone: string }> = {
  draft: { label: 'Draft', tone: 'bg-muted text-muted-foreground' },
  sent: { label: 'Sent', tone: 'bg-primary/15 text-foreground' },
  received: { label: 'Received', tone: 'bg-primary/25 text-foreground' },
  proposal_on_the_way: { label: 'Proposal on the way', tone: 'bg-[oklch(0.9354_0.2254_121.5)] text-[oklch(0.2_0.03_140)]' },
  proposal_sent: { label: 'Proposal sent', tone: 'bg-[oklch(0.33_0.06_150)] text-[oklch(0.97_0.005_100)]' },
  withdrawn: { label: 'Withdrawn', tone: 'bg-muted text-muted-foreground' },
}
const day = (s: string | null) => (s ? new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null)

/** Makes a brief and opens it. Shown only where the server says briefs are on. */
export function useNewBrief() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const start = async () => {
    setBusy(true)
    try {
      const { token } = await brandReviewApi.newBrief()
      router.push(`/my-briefs/${token}`)
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'A new brief could not be started.')
      setBusy(false)
    }
  }
  return { start, busy }
}

export function MyBriefs() {
  const [data, setData] = useState<{ enabled: boolean; briefs: MyBrief[] } | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const { start, busy } = useNewBrief()

  // ?new=1 (the "Submit a brief to our team" card) opens a new brief straight away.
  useEffect(() => {
    if (data?.enabled && new URLSearchParams(window.location.search).get('new') === '1') {
      window.history.replaceState(null, '', '/my-briefs')
      start()
    }
  }, [data?.enabled]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    brandReviewApi.briefs().then(setData).catch((e: unknown) => setFailure(e instanceof Error ? e.message : 'Your briefs did not load.'))
  }, [])

  return (
    <div className="flex w-full max-w-4xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-[30px] font-medium leading-none tracking-[-0.03em]">Briefs</h1>
          <p className="mt-2 text-sm text-muted-foreground">Tell us about a campaign, with a budget. We come back with a proposal.</p>
        </div>
        {data?.enabled && (
          <Button onClick={start} disabled={busy} className="rounded-full">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <><Plus className="mr-1.5 size-4" />New brief</>}
          </Button>
        )}
      </header>

      {failure ? <p className="m-0 text-sm text-destructive">{failure}</p>
        : !data ? <div className="h-40 animate-pulse rounded-[20px] bg-muted" />
        : data.briefs.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-[20px] border bg-card p-10 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-muted"><FileText className="size-6" strokeWidth={1.75} /></span>
            <p className="m-0 text-[17px] font-medium">No briefs yet</p>
            <p className="m-0 text-sm text-muted-foreground">
              {data.enabled ? 'Start one now. It saves as you go.' : 'Briefs from your account are coming soon. Your account manager can send you a brief link.'}
            </p>
          </div>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {data.briefs.map(b => {
              const st = STATE[b.state]
              const when = b.state === 'draft' ? `Started ${day(b.created_at)}` : b.sent_at ? `Sent ${day(b.sent_at)}` : day(b.updated_at)
              const row = (
                <>
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-muted"><FileText className="size-4" strokeWidth={1.75} /></span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15px] font-medium">{b.name || 'Untitled campaign'}</span>
                    <span className="text-xs text-muted-foreground">{when}</span>
                  </span>
                  <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', st.tone)}>{st.label}</span>
                  <ArrowRight className="size-4 text-muted-foreground" />
                </>
              )
              return (
                <li key={b.token}>
                  <Link href={`/my-briefs/${b.token}`} className="flex items-center gap-3 rounded-[20px] border bg-card p-4 transition-colors hover:border-foreground/30">{row}</Link>
                </li>
              )
            })}
          </ul>
        )}
    </div>
  )
}
