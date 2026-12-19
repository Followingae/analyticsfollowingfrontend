'use client'

/**
 * /billing: plan and credits, every invoice, and the cashback pool.
 * A client we invoice sees the same screen with top-ups and module prices, and no plan to buy.
 * Money that did not load is a dash, never a zero.
 */

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { useEnhancedAuth } from '@/contexts/EnhancedAuthContext'
import { type BillingStatus } from '@/services/billingManager'
import { hydrateBillingCurrency } from '@/config/planPricing'
import { isManagedAccount } from '@/hooks/useCommercialAccount'
import { useBrandModules } from '@/hooks/useBrandModules'
import { fetchBillingStatus } from '@/services/brandBillingApi'
import { BillingHub } from '@/components/ss/billing/BillingHub'
import { SubscriptionsPage } from '@/components/ss/billing/SubscriptionsPage'

import { useAccountInvoices } from '@/components/billing/useAccountInvoices'
import { CashbackPoolPanel } from '@/components/billing/CashbackPoolPanel'
import { InvoicesView, usePaperwork, type PaperItem } from '@/components/billing/PaperworkGrid'
import { SsBillingOverview } from '@/components/ss/SsBilling'
import { ssApi } from '@/services/ssApi'

export default function BillingPage() {
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        {/* useSearchParams (the deep-linked tabs) needs a Suspense boundary. */}
        <Suspense>
          <BillingContent />
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

/** Invoices first: what a client opens Billing for is what they owe and what they paid.
 *  'plan' stays a deep link people have. */
const TABS = ['overview', 'invoices', 'plan', 'cashback-pool'] as const

type Load = 'loading' | 'loaded' | 'empty' | 'failed'

function Shell({ children, titled = true }: { children: React.ReactNode; titled?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <div className="space-y-10">
        {titled && <h1 className="text-[34px] font-semibold leading-tight tracking-[-0.02em]">Billing</h1>}
        {children}
      </div>
    </div>
  )
}

function BillingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useEnhancedAuth()

  const [load, setLoad] = useState<Load>('loading')
  const [status, setStatus] = useState<BillingStatus | null>(null)

  // Both invoice sources, fetched once for the whole page: the outstanding
  // figure at the top and the Invoices tab are the same numbers, so they are
  // the same request.
  const invoices = useAccountInvoices(!!user)

  // Every module's invoices (sales links, proposals, campaigns, creator contracting, plan),
  // plus the card-paid plan invoices only Stripe holds, as one grid.
  const paperwork = usePaperwork()
  const fromStripe: PaperItem[] = invoices.invoices.filter(i => i.source === 'stripe').map(i => ({
    id: i.key, kind: 'invoice', module: 'plan', title: 'Your plan', label: i.reference ? `Invoice ${i.reference}` : i.what,
    status: i.status === 'paid' ? 'paid' : 'unpaid', amount: i.gross, currency: i.currency,
    date: i.dateIso, url: i.fileUrl, pay_url: i.status === 'paid' ? null : i.viewUrl, href: null,
  }))
  const allPaper = { ...paperwork, items: [...paperwork.items, ...fromStripe] }

  // Read once, here, because one field on it decides what the whole page looks
  // like. `payment.invoiced` is the ONLY correct answer to "card or invoice":
  // it is read from the team owner's row, so a member of an invoiced client
  // whose own billing_type is unset is never shown a card form.
  const modules = useBrandModules(!!user)

  const refresh = useCallback(async () => {
    if (!user) return
    try {
      const result = await fetchBillingStatus<BillingStatus>()
      if (!result || !result.plan) {
        setStatus(result)
        setLoad('empty')
        return
      }
      // Adopt the currency the backend actually charges in, so nothing static
      // on this page can quote a different one from the invoice.
      hydrateBillingCurrency(result.plan?.currency)
      setStatus(result)
      setLoad('loaded')
    } catch {
      setStatus(null)
      setLoad('failed')
    }
  }, [user])

  useEffect(() => {
    void refresh()

    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    const onCredits = () => void refresh()

    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('credit-balance-changed', onCredits)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('credit-balance-changed', onCredits)
    }
  }, [refresh])

  // Returns from Stripe land back here.
  useEffect(() => {
    const topup = searchParams.get('topup')
    const ssReturn = searchParams.get('tab') === 'overview'
    if (topup === 'success' && !ssReturn) toast.success('Your pool has been topped up.')
    if (topup === 'cancelled') toast.info('Top up cancelled. Nothing was charged.')

    // Self-serve Stripe Checkout (/api/v1/ss/billing) returns with ?credits=success (top-up)
    // or ?plan=changed (plan) plus session_id; the session says what was bought. Cancelled:
    // ?topup=cancelled or ?checkout=cancelled.
    const sessionId = searchParams.get('session_id')
    const checkout = searchParams.get('checkout')
    if (checkout === 'cancelled') toast.info('Nothing was changed and nothing was charged.')
    if (sessionId && (searchParams.get('credits') === 'success' || searchParams.get('plan') === 'changed')) {
      ssApi.billing.session(sessionId).then((s) => {
        if (s.kind === 'topup') toast.success(s.credits_added ? `${s.credits_added.toLocaleString('en')} credits added.` : 'Payment received. Your credits land in a moment.')
        else toast.success('Your plan is updated.')
      }).catch(() => {}).finally(() => window.dispatchEvent(new Event('credit-balance-changed')))
    }

    const plan = searchParams.get('plan')
    if (plan === 'changed' && !sessionId) toast.success('Your plan is updated.')
    if (plan === 'cancelled') toast.info('Nothing was changed and nothing was charged.')
  }, [searchParams])

  // Plan and credits first (self-serve, Dec 2026). 'plan' is the older address for the
  // same place and lands on it; managed accounts keep their plan panels inside it.
  const tabParam = searchParams.get('tab') ?? 'overview'
  const raw = (TABS as readonly string[]).includes(tabParam) ? tabParam : 'overview'
  const activeTab = raw === 'plan' ? 'overview' : raw
  const goTab = (tab: string) =>
    router.replace(tab === 'overview' ? '/billing' : `/billing?tab=${tab}`, { scroll: false })

  // Both reads are waited on together. Rendering the summary card before the
  // entitlements answer would mean showing an "Update card" button and then
  // taking it away from a client we invoice.
  if (load === 'loading' || !modules.settled) {
    return (
      <Shell>
        <Skeleton className="h-[200px]" />
        <Skeleton className="h-[320px]" />
      </Shell>
    )
  }

  // The request did not answer. This is NOT "you have no subscription", and it
  // no longer says so.
  if (load === 'failed') {
    return (
      <Shell>
        <SsBillingOverview />
        <Card>
          <CardContent className="space-y-ds-2 py-ds-5 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="text-ds-body font-medium">We could not load your billing</p>
            <p className="text-ds-body-sm text-muted-foreground">
              Your plan and everything on it are unchanged. This is our side, not yours.
            </p>
            <Button variant="outline" size="sm" onClick={() => void refresh()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      </Shell>
    )
  }

  // The server answered, and there is genuinely no billing record yet.
  if (load === 'empty' || !status) {
    return (
      <Shell>
        <SsBillingOverview />
        <Card>
          <CardContent className="space-y-ds-2 py-ds-5 text-center">
            <p className="text-ds-body font-medium">There is no billing on this account yet</p>
            <p className="text-ds-body-sm text-muted-foreground">
              Nothing has been charged and no card is held. Your account manager can set up a plan
              whenever you are ready.
            </p>
            <Button variant="outline" size="sm" asChild>
              <a href="mailto:support@following.ae?subject=Setting%20up%20a%20plan">
                Ask your account manager
              </a>
            </Button>
          </CardContent>
        </Card>
      </Shell>
    )
  }

  // The server's own flag when we have it. The older derivation (billing_type
  // on the signed-in user, or an 'admin_managed' subscription status) is only
  // the fallback for an account the entitlements route does not cover yet.
  const managed = modules.snapshot
    ? modules.snapshot.payment.invoiced
    : isManagedAccount(status)

  return (
    <Shell titled={false}>

      <Tabs value={activeTab} onValueChange={goTab} className="space-y-10">
        {/* The title and the three places, on one line. Nothing else above the money. */}
        <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[34px] font-semibold leading-tight tracking-[-0.02em]">Billing</h1>
        <TabsList className="h-auto rounded-full bg-white p-1 dark:bg-white/[0.05]">
          <TabsTrigger value="overview" className="rounded-full px-4 py-1.5 data-[state=active]:bg-[#111] data-[state=active]:text-white data-[state=active]:shadow-none dark:data-[state=active]:bg-white dark:data-[state=active]:text-[#111]">Plan and credits</TabsTrigger>
          <TabsTrigger value="invoices" className="rounded-full px-4 py-1.5 data-[state=active]:bg-[#111] data-[state=active]:text-white data-[state=active]:shadow-none dark:data-[state=active]:bg-white dark:data-[state=active]:text-[#111]">Invoices</TabsTrigger>
          {/* The cashback tab is gated on the same thing it has always been
              gated on: an account we invoice does not see it. Stated plainly
              because `invoiced` means only "no card, we raise invoices" and
              carries no information about cashback, merchants or FA. It is a
              proxy that holds today because our invoiced clients are the
              managed ones, and it will drift the first time a card paying
              client gets cashback. The real gate is a module or whether the
              client has merchants at all, and neither is wired yet. */}
          {!managed && <TabsTrigger value="cashback-pool" className="rounded-full px-4 py-1.5 data-[state=active]:bg-[#111] data-[state=active]:text-white data-[state=active]:shadow-none dark:data-[state=active]:bg-white dark:data-[state=active]:text-[#111]">Cashback pool</TabsTrigger>}
        </TabsList>
        </div>

        <TabsContent value="overview" className="space-y-ds-3">
          {!managed && searchParams.get('view') === 'plans'
            ? <SubscriptionsPage managed={false} backHref="/billing" />
            : <BillingHub managed={managed} hideTitle invoicesLoading={paperwork.loading}
                invoices={allPaper.items.filter((i) => i.kind === 'invoice').slice(0, 6).map((i) => ({ key: String(i.id), what: i.label || i.title || 'Invoice',
                  dateIso: i.date || '', gross: i.amount ?? null, currency: i.currency || 'AED', status: i.status || '',
                  fileUrl: i.url ?? null, viewUrl: i.pay_url ?? null }))} />}

          <p className="text-ds-caption text-muted-foreground">
            Questions about any of this: support@following.ae, Monday to Friday, 9am to 6pm GST.
          </p>
        </TabsContent>

        {/* 5. What have I been charged. One list, both sources, every account. */}
        <TabsContent value="invoices">
          <InvoicesView data={allPaper} />
        </TabsContent>

        {!managed && (
          <TabsContent value="cashback-pool" className="space-y-ds-3">
            <CashbackPoolPanel />
          </TabsContent>
        )}
      </Tabs>

    </Shell>
  )
}
