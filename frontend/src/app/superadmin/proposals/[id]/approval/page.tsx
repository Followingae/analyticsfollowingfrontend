'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useCrumbName } from "@/lib/consoleTrail"
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import {
  ArrowLeft, Send, UserPlus, CheckCircle2, RotateCcw, Flag, ArrowUp, ArrowDown, Plus, Trash2,
  Construction, Instagram, Gift } from 'lucide-react'
import { proposalApprovalApi, type ApprovalStep } from '@/services/proposalApprovalApi'
import { clientApi } from '@/services/clientManagementApi'
import { ClientCommercialTab } from '@/components/clients/ClientCommercialTab'
import { TmAddCreatorsDialog } from '@/components/proposals/TmAddCreatorsDialog'
import { EditBookingDialog, type EditBookingRow } from '@/components/proposals/EditBookingDialog'
import { PlatformIcon } from '@/components/icons/PlatformIcon'
import { describeIncludes, describeLine, isBundleKey, platformsOfLine } from '@/lib/deliverables'
import { SellingMode } from '@/components/superadmin/proposals/SellingMode'
import { PriceModifierCard } from '@/components/superadmin/proposals/PriceModifierCard'
import { GateOverrideCard } from '@/components/superadmin/proposals/GateOverrideCard'
import { Aed, PageHead } from '@/components/console/primitives'
import { useConfirm } from '@/components/console/confirm'

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  draft: { label: 'Draft', cls: 'bg-muted text-foreground' },
  building: { label: 'Building (talent manager)', cls: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  pending_internal_review: { label: 'Internal review', cls: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  internal_changes_requested: { label: 'Changes requested', cls: 'bg-orange-500/10 text-orange-600 border-orange-500/20' },
  internally_approved: { label: 'Internally approved', cls: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  sent: { label: 'Sent to client', cls: 'bg-purple-500/10 text-purple-600 border-purple-500/20' },
}

const APPROVER_ROLES = [
  { value: 'cofounder', label: 'Cofounder' },
  { value: 'ceo', label: 'CEO' },
  { value: 'account_manager', label: 'Account Manager' },
]

export default function ProposalApprovalPage() {
  const params = useParams()
  const router = useRouter()
  const proposalId = params.id as string
  const confirmAction = useConfirm()

  const [ws, setWs] = useState<any>(null)
  useCrumbName(proposalId, ws?.proposal?.campaign_name || ws?.proposal?.title)
  /* A barter proposal pays creators in product, which changes two things on this screen:
     the picker opens narrowed to people who take barter, and a creator who has not agreed
     is badged, because the client is only ever served the ones who have. */
  const isBarterProposal = ws?.proposal?.campaign_type_target === 'barter_portal'
  /* A managed PAID deal can carry creators on product too (its barter allowance). The
     picker then adds either half; the roster badges who is on product. */
  const productAllowance = ws?.proposal?.campaign_type_target === 'influencer'
    ? { slots: ws?.proposal?.barter_slots ?? null, product: ws?.proposal?.barter_product ?? null }
    : null
  const [chain, setChain] = useState<any>(null)
  const [talentManagers, setTalentManagers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  // form state
  const [assignTM, setAssignTM] = useState('')
  const [steps, setSteps] = useState<Partial<ApprovalStep>[]>([])
  const [showPicker, setShowPicker] = useState(false)
  const [discountPct, setDiscountPct] = useState('')
  // Ticked creators, for removing a batch in one go. Cleared after every reload so a
  // stale id can never be sent at a roster that has already changed underneath it.
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [editingBooking, setEditingBooking] = useState<EditBookingRow | null>(null)
  const [approveNotes, setApproveNotes] = useState('')
  const [sendBackNotes, setSendBackNotes] = useState('')
  const [shareUrl, setShareUrl] = useState<string | null>(null)
  const [shareMode, setShareMode] = useState<'gated' | 'open' | null>(null)
  const [wipNote, setWipNote] = useState('')

  const toggleWip = (enabled: boolean) => run(async () => {
    await proposalApprovalApi.setWorkInProgress(proposalId, enabled, enabled ? wipNote : undefined)
    await load()
  })

  const genShare = (mode: 'gated' | 'open' = 'gated') => run(async () => {
    const res = await proposalApprovalApi.createShare(proposalId, { reveal_mode: mode })
    const url = `${window.location.origin}${res.data?.share_path || ''}`
    setShareUrl(url)
    setShareMode(res.data?.reveal_mode || mode)
    try { await navigator.clipboard.writeText(url) } catch { /* ignore */ }
  })

  const revokeShare = () => run(async () => {
    await proposalApprovalApi.revokeShare(proposalId)
    setShareUrl(null)
    setShareMode(null)
  })

  const load = async () => {
    setLoading(true); setErr(null)
    try {
      const [wsRes, chainRes, tmRes] = await Promise.all([
        proposalApprovalApi.getWorkspace(proposalId),
        proposalApprovalApi.getChain(proposalId),
        clientApi.listStaff('talent_manager').catch(() => ({ data: [] })),
      ])
      setWs(wsRes.data)
      setChain(chainRes.data)
      setSteps((chainRes.data?.steps || []).map((s: ApprovalStep) => ({ ...s })))
      setTalentManagers(tmRes.data || [])
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { if (proposalId) load() }, [proposalId])

  const run = async (fn: () => Promise<any>) => {
    setBusy(true); setErr(null)
    try { await fn(); setPicked(new Set()); await load() }
    catch (e) { setErr(e instanceof Error ? e.message : 'Action failed') }
    finally { setBusy(false) }
  }

  const togglePick = (id: string) => setPicked((prev) => {
    const next = new Set(prev)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })

  if (loading) {
    return <SuperadminLayout><div className="p-6 text-muted-foreground">Loading…</div></SuperadminLayout>
  }
  if (!ws) {
    return <SuperadminLayout><div className="p-6 text-muted-foreground">{err || 'Proposal not found'}</div></SuperadminLayout>
  }

  const status: string = ws.proposal?.status
  const sb = STATUS_LABEL[status] || { label: status, cls: 'bg-muted' }
  const budgetVisible: boolean = ws.budget_visible
  const wip: boolean = !!ws.proposal?.work_in_progress
  // Role-based visibility - only show each actor the cards they can act on.
  const viewer = ws.viewer || {}
  // A custom price only ever gets written by the discount, so its presence is what tells us
  // this proposal is off standard rates — and whether to offer the way back.
  const discountedList = (ws.influencers || []).filter(
    (i: any) => i.custom_sell_pricing && Object.keys(i.custom_sell_pricing).length > 0)
  const anyDiscounted: boolean = discountedList.length > 0
  /* How far off standard the proposal is, as one number. A strikethrough per row was the
     only sign a discount existed, and on a 56-creator roster that is not a sign at all:
     a roster-wide 15% went unnoticed until a client had already bought at it. */
  const offStandard = (() => {
    let std = 0, now = 0
    for (const i of discountedList) {
      const s0 = Number(i.sell_price_snapshot?.reel ?? i.estimated_cost ?? 0)
      const c0 = Number(i.custom_sell_pricing?.reel ?? s0)
      if (s0 > 0) { std += s0; now += c0 }
    }
    return std > 0 ? Math.round((1 - now / std) * 1000) / 10 : 0
  })()
  const chainEditable = ['draft', 'building', 'internal_changes_requested'].includes(status)
  const canEditChain = viewer.is_operator && chainEditable

  return (
    <SuperadminLayout>
      <div className="flex-1 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push(`/work/proposals/${proposalId}`)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="space-y-2">
            <PageHead title={ws.proposal?.campaign_name || ws.proposal?.title || 'Proposal'} />
            <div className="flex items-center gap-2">
              <Badge className={sb.cls}>{sb.label}</Badge>
              {status === 'pending_internal_review' && chain?.current_approval_step && (
                <span className="text-sm text-muted-foreground">Awaiting step {chain.current_approval_step}</span>
              )}
              {ws.proposal?.internal_round > 0 && (
                <span className="text-xs text-muted-foreground">round {ws.proposal.internal_round}</span>
              )}
            </div>
          </div>
          {budgetVisible && ws.proposal?.total_budget != null && (
            <div className="ml-auto text-right">
              <div className="text-xs text-muted-foreground">Total budget</div>
              <div className="text-lg font-semibold"><Aed>{Number(ws.proposal.total_budget).toLocaleString('en-AE')}</Aed></div>
            </div>
          )}
        </div>

        {err && <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{err}</div>}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT: influencers + TM build */}
          <div className="space-y-6 lg:col-span-2">
            {/* How this one is sold, and which band each creator fills.
                It lived only on the proposal record, which is not where anybody builds a
                roster: the work happens here, so a deal bought as "three micro and one
                nano a month" had nowhere on this page to say so. */}
            {/* A barter proposal is sold by the head and cannot be anything else: there is
                no budget to pick against and no rates to band into tiers. Offering "by
                budget" here would let one click flip it out of count mode and leave the
                client with a budget bar on a deal that has no money in it. */}
            {viewer.is_operator && !isBarterProposal && <SellingMode proposalId={proposalId} />}
            {viewer.is_operator && isBarterProposal && (
              <div className="rounded-lg border bg-card px-4 py-3 text-sm">
                <span className="font-medium">Sold by the head.</span>{' '}
                <span className="text-muted-foreground">
                  The client picks
                  {ws?.proposal?.creator_slots ? ` up to ${ws.proposal.creator_slots}` : ' a set number of'}
                  {' '}creators and sees the product, not a price.
                </span>
              </div>
            )}

            {viewer.is_operator && anyDiscounted && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm">
                <span className="font-medium text-amber-700 dark:text-amber-500">
                  Off standard rates
                </span>
                <span className="text-muted-foreground">
                  {' · '}{discountedList.length} of {(ws.influencers || []).length} creators
                  {offStandard > 0 ? `, averaging ${offStandard}% below the standard price` : ''}
                </span>
              </div>
            )}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Influencers</CardTitle>
                  <CardDescription>{(ws.influencers || []).length} added{budgetVisible ? '' : ' · per-influencer pricing only'}</CardDescription>
                </div>
                {viewer.is_operator && (
                  <div className="flex items-center gap-2">
                    {/* Removing a batch. Only appears once something is ticked, so the
                        destructive action is never the resting state of the header. */}
                    {picked.size > 0 && (
                      <Button size="sm" variant="destructive" disabled={busy}
                              onClick={async () => {
                                const ids = Array.from(picked)
                                const names = (ws.influencers || [])
                                  .filter((i: any) => picked.has(i.id))
                                  .map((i: any) => '@' + (i.username || '?'))
                                  .join(', ')
                                const ok = await confirmAction({
                                  kind: 'destructive',
                                  title: `Remove ${ids.length} creator${ids.length === 1 ? '' : 's'} from the proposal`,
                                  body: names,
                                  losses: [
                                    { label: 'Their frozen prices and any discount on them', detail: 'Re-adding a creator quotes them at the current standard rate.' },
                                    { label: 'Anything the client already picked on them is dropped', warn: true },
                                    { label: 'Their record in the master database is kept', kept: true },
                                  ],
                                  confirmLabel: `Remove ${ids.length} creator${ids.length === 1 ? '' : 's'}`,
                                  cancelLabel: 'Leave them on',
                                })
                                if (!ok) return
                                run(() => proposalApprovalApi.bulkRemoveInfluencers(proposalId, ids))
                              }}>
                        <Trash2 className="mr-1.5 h-4 w-4" />Remove {picked.size}
                      </Button>
                    )}
                    {/* A client asks for a better rate on the whole package. The alternative is
                        editing every creator by hand, or editing the master database, which
                        would change what every other client is quoted. */}
                    <div className="flex items-center gap-1.5">
                      <Input
                        type="number" min={0} max={99} value={discountPct}
                        onChange={(e) => setDiscountPct(e.target.value)}
                        className="h-8 w-16" placeholder="10"
                      />
                      <span className="text-sm text-muted-foreground">% off</span>
                      <Button size="sm" variant="outline" disabled={busy || !discountPct}
                              onClick={async () => {
                                const pct = Number(discountPct)
                                if (!Number.isFinite(pct) || pct <= 0 || pct >= 100) {
                                  window.alert('Enter a percentage between 1 and 99'); return
                                }
                                /* Ticked creators are the scope when there are any. This
                                   button used to ignore the tick boxes entirely and always
                                   hit the whole roster, which is how one intended discount
                                   became 56 of them. The dialog now names the count so the
                                   scope is impossible to click past. */
                                const ids = Array.from(picked)
                                const scope = ids.length
                                  ? `the ${ids.length} creator${ids.length === 1 ? '' : 's'} you ticked`
                                  : `ALL ${(ws.influencers || []).length} creators on this proposal`
                                /* destructive rather than money: the discount changes what
                                   the client is quoted, but this screen holds per-creator
                                   reel prices and the client's budget, not the roster sell
                                   total the discount lands on. Restating a figure we have
                                   not computed is worse than naming the scope plainly. */
                                const ok = await confirmAction({
                                  kind: 'destructive',
                                  title: `Take ${pct}% off ${scope}`,
                                  body: 'Every sell price in that scope is rewritten to the discounted figure, which is what the client sees and buys at.',
                                  losses: [
                                    { label: 'Any per-creator price already negotiated in that scope is overwritten', warn: true },
                                    { label: 'Cost prices are untouched, so margin absorbs the whole discount', warn: true },
                                    { label: 'The master database and every other client quote are untouched', kept: true },
                                    { label: 'Standard rates can be put back from this header', kept: true },
                                  ],
                                  confirmLabel: `Take ${pct}% off`,
                                  cancelLabel: 'Leave the prices as they are',
                                })
                                if (!ok) return
                                run(() => proposalApprovalApi.applyDiscount(proposalId, pct, ids.length ? ids : undefined))
                              }}>
                        {picked.size > 0 ? `Apply to ${picked.size}` : 'Apply to all'}
                      </Button>
                    </div>
                    {anyDiscounted && (
                      <Button size="sm" variant="ghost" disabled={busy}
                              onClick={async () => {
                                const ok = await confirmAction({
                                  kind: 'destructive',
                                  title: 'Put every creator back to their standard rate',
                                  body: `${discountedList.length} creator${discountedList.length === 1 ? '' : 's'} on this proposal ${discountedList.length === 1 ? 'is' : 'are'} off standard rates. Every one of them goes back to the price the master database quotes.`,
                                  losses: [
                                    { label: 'Every per-creator price negotiated on this proposal', detail: 'Including rates agreed one creator at a time, not just the roster discount.' },
                                    { label: 'The prices cannot be recovered, they have to be re-entered', warn: true },
                                    { label: 'The roster itself and anything the client picked are kept', kept: true },
                                  ],
                                  confirmLabel: 'Put back to standard rates',
                                  cancelLabel: 'Keep the negotiated prices',
                                })
                                if (!ok) return
                                run(() => proposalApprovalApi.applyDiscount(proposalId, 0))
                              }}>
                        <RotateCcw className="mr-1.5 h-4 w-4" />Standard rates
                      </Button>
                    )}
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => setShowPicker(true)}>
                      <UserPlus className="mr-1.5 h-4 w-4" />Add creators
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      {viewer.is_operator && (
                        <TableHead className="w-10">
                          <Checkbox
                            aria-label="Select every creator"
                            checked={(ws.influencers || []).length > 0 && picked.size === (ws.influencers || []).length}
                            onCheckedChange={(on: boolean | 'indeterminate') =>
                              setPicked(on === true ? new Set((ws.influencers || []).map((i: any) => i.id)) : new Set())
                            }
                          />
                        </TableHead>
                      )}
                      <TableHead>Creator</TableHead>
                      <TableHead>Followers</TableHead>
                      <TableHead>Booking</TableHead>
                      {viewer.is_operator && <TableHead>Internal</TableHead>}
                      {viewer.is_operator && <TableHead className="text-right">Review</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(ws.influencers || []).map((inf: any) => {
                      // What is booked, priced line by line: a discount beats the frozen
                      // price, as everywhere else. This read the reel rate whatever the
                      // booking was, so a TikTok or package booking showed a wrong number.
                      const lines: any[] = inf.assigned_deliverables || []
                      const priceOf = (src: any, l: any) => (src?.[l.type] != null ? Number(src[l.type]) * (l.quantity || 1) : null)
                      const sum = (src: any) => {
                        const v = lines.map((l) => priceOf(src, l))
                        return v.some((x) => x != null) ? v.reduce((a: number, x) => a + (x ?? 0), 0) : null
                      }
                      const standard = sum(inf.sell_price_snapshot) ?? inf.estimated_cost ?? null
                      const effective = sum({ ...(inf.sell_price_snapshot || {}), ...(inf.custom_sell_pricing || {}) })
                      const rate = effective ?? standard ?? '-'
                      const discounted = effective != null && standard != null && effective < Number(standard)
                      return (
                        <TableRow key={inf.id} data-state={picked.has(inf.id) ? 'selected' : undefined}>
                          {viewer.is_operator && (
                            <TableCell>
                              <Checkbox
                                aria-label={`Select @${inf.username || 'creator'}`}
                                checked={picked.has(inf.id)}
                                onCheckedChange={() => togglePick(inf.id)}
                              />
                            </TableCell>
                          )}
                          <TableCell className="font-medium">
                            {/* Deciding whether to keep someone usually means looking at the
                                account. Opens in a new tab so the review is not lost. */}
                            {inf.username ? (
                              <a
                                href={`https://www.instagram.com/${inf.username}/`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Open @${inf.username} on Instagram`}
                                className="inline-flex items-center gap-1.5 hover:underline"
                              >
                                @{inf.username}
                                <Instagram className="h-3.5 w-3.5 text-muted-foreground" />
                              </a>
                            ) : '-'}
                            <div className="text-xs text-muted-foreground">{inf.full_name}</div>
                          </TableCell>
                          <TableCell>{inf.followers_count ? Number(inf.followers_count).toLocaleString() : '-'}</TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-0.5">
                              {lines.map((l, i) => (
                                <span key={l.type + i} className="inline-flex items-center gap-1.5 text-xs" title={isBundleKey(l.type) ? describeIncludes(l.includes) : undefined}>
                                  {platformsOfLine(l).map((pl) => <PlatformIcon key={pl} platform={pl} className="h-3 w-3 text-muted-foreground" />)}
                                  {describeLine(l)}
                                </span>
                              ))}
                              <span className="text-sm font-medium">
                                {rate === '-' ? '-' : `AED ${Number(rate).toLocaleString('en-AE')}`}
                                {discounted && (
                                  <span className="ml-2 text-xs font-normal text-muted-foreground line-through">
                                    {Number(standard).toLocaleString('en-AE')}
                                  </span>
                                )}
                              </span>
                              {viewer.is_operator && inf.influencer_db_id && (
                                <button
                                  type="button"
                                  className="w-fit text-xs font-medium text-primary hover:underline"
                                  onClick={() => setEditingBooking({
                                    id: String(inf.id), influencer_db_id: String(inf.influencer_db_id),
                                    username: inf.username, assigned_deliverables: lines,
                                    paid_in_product: !!inf.paid_in_product,
                                  })}
                                >
                                  Change booking
                                </button>
                              )}
                            </div>
                          </TableCell>
                          {viewer.is_operator && (
                            <TableCell>
                              {inf.internal_status === 'approved' && <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Approved</Badge>}
                              {inf.internal_status === 'flagged' && <Badge className="bg-orange-500/10 text-orange-600 border-orange-500/20" title={inf.internal_flag_note || ''}>Flagged</Badge>}
                              {(!inf.internal_status || inf.internal_status === 'pending') && <Badge variant="outline">Pending</Badge>}
                              {/* On a barter proposal, whether this creator has agreed to
                                  take the product. The client is served the ones on "agreed"
                                  and nobody else, so a creator added from the picker who has
                                  never been asked says so here rather than quietly sitting
                                  in a roster the client will never see. */}
                              {!isBarterProposal && (inf as { paid_in_product?: boolean }).paid_in_product && (
                                <Badge variant="outline" className="gap-1" title="Paid in product, outside the budget">
                                  <Gift className="h-3 w-3" />
                                  {(inf as { barter_product?: string | null }).barter_product || 'On product'}
                                </Badge>
                              )}
                              {isBarterProposal && (inf as { barter_state?: string }).barter_state !== 'agreed' && (
                                <Badge
                                  variant="outline"
                                  className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                                  title="Not shown to the client until they have agreed to the product"
                                >
                                  {(inf as { barter_state?: string }).barter_state === 'declined'
                                    ? 'Said no'
                                    : 'Not asked yet'}
                                </Badge>
                              )}
                            </TableCell>
                          )}
                          {viewer.is_operator && (
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button size="sm" variant="ghost" disabled={busy} title="Approve"
                                  onClick={() => run(() => proposalApprovalApi.reviewInfluencer(proposalId, inf.id, 'approved'))}>
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                </Button>
                                <Button size="sm" variant="ghost" disabled={busy} title="Flag"
                                  onClick={() => {
                                    const note = window.prompt('Reason for flag (optional):') || undefined
                                    run(() => proposalApprovalApi.reviewInfluencer(proposalId, inf.id, 'flagged', note))
                                  }}>
                                  <Flag className="h-4 w-4 text-orange-600" />
                                </Button>
                                <Button size="sm" variant="ghost" disabled={busy} title="Remove from proposal"
                                  onClick={async () => {
                                    const ok = await confirmAction({
                                      kind: 'destructive',
                                      title: `Remove @${inf.username || 'this creator'} from the proposal`,
                                      losses: [
                                        { label: 'The frozen price on this creator and any discount on it', detail: 'Re-adding quotes the current standard rate.' },
                                        { label: 'Anything the client already picked on them is dropped', warn: true },
                                        { label: 'Their record in the master database is kept', kept: true },
                                      ],
                                      confirmLabel: 'Remove the creator',
                                      cancelLabel: 'Leave them on',
                                    })
                                    if (!ok) return
                                    run(() => proposalApprovalApi.removeInfluencer(proposalId, inf.id))
                                  }}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          )}
                        </TableRow>
                      )
                    })}
                    {(ws.influencers || []).length === 0 && (
                      <TableRow><TableCell colSpan={viewer.is_operator ? 6 : 3} className="text-center text-sm text-muted-foreground py-6">No influencers yet</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Talent manager: add creator + submit (active while building) */}
            {viewer.is_assigned_tm && (status === 'building' || status === 'internal_changes_requested') && (
              <Card>
                <CardHeader>
                  <CardTitle>Add creator (talent manager)</CardTitle>
                  <CardDescription>Adds to the master database and attaches to this proposal.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-center" disabled={busy} onClick={() => setShowPicker(true)}>
                    <UserPlus className="mr-1.5 h-4 w-4" /> Add creators from database
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Need a creator not in the database? Add them (with cost prices) from the Influencer Database. A superadmin sets sell pricing before they become selectable.
                  </p>
                  <Button variant="default" className="w-full" disabled={busy || (ws.influencers || []).length === 0}
                    onClick={() => run(() => proposalApprovalApi.submit(proposalId))}>
                    <Send className="mr-1 h-4 w-4" /> Submit for internal approval
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* RIGHT: chain, operator + approver actions, history */}
          <div className="space-y-6">
            {/* Operator: assign TM (before review starts) */}
            {viewer.is_operator && (status === 'draft' || status === 'building' || status === 'internal_changes_requested') && (
              <Card>
                <CardHeader><CardTitle>Operator</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-xs">Send for influencer adding → talent manager</Label>
                    <div className="mt-1 flex gap-2">
                      <Select value={assignTM} onValueChange={setAssignTM}>
                        <SelectTrigger className="h-9"><SelectValue placeholder="Pick talent manager" /></SelectTrigger>
                        <SelectContent>
                          {talentManagers.map((t) => <SelectItem key={t.id} value={t.id}>{t.full_name || t.email}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Button disabled={busy || !assignTM} onClick={() => run(() => proposalApprovalApi.sendForAdding(proposalId, assignTM))}>Assign</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Operator override: approve the whole chain in one click (running it solo) */}
            {viewer.is_operator && ['draft', 'building', 'pending_internal_review', 'internal_changes_requested'].includes(status) && (
              <Card>
                <CardHeader>
                  <CardTitle>Approve internally</CardTitle>
                  <CardDescription>Skip the maker → approver chain and mark it internally approved now. You can approve with no creators yet and share commercial-first (agreement + advance invoice); curate creators later.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" disabled={busy}
                    onClick={() => run(() => proposalApprovalApi.internalApprove(proposalId))}>
                    <CheckCircle2 className="mr-1 h-4 w-4" /> Mark internally approved
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* "Still working on this" — the curtain.
                Only meaningful once the client can actually reach the proposal; before
                that they cannot see it anyway and the toggle would just be noise. */}
            {viewer.is_operator && (status === 'sent' || status === 'in_review' || status === 'more_requested') && (
              <Card className={wip ? 'border-amber-500/40 bg-amber-500/5' : undefined}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Construction className="h-4 w-4" />
                    {wip ? 'Client sees "we\'re still working on this"' : 'Park this proposal'}
                  </CardTitle>
                  <CardDescription>
                    {wip
                      ? 'The proposal stays in their list, but opening it shows an overlay instead of the creators, and they cannot select or approve. Lift it when you\'re ready for them to look again.'
                      : 'Adding more creators or re-pricing? Park it. The client keeps the proposal but sees an overlay instead of a half-finished roster. Nothing is served to them and nothing can be approved until you lift it.'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {wip ? (
                    <>
                      {ws.proposal?.work_in_progress_note && (
                        <p className="rounded-md border bg-background p-2 text-xs">
                          They see: “{ws.proposal.work_in_progress_note}”
                        </p>
                      )}
                      <Button disabled={busy} onClick={() => toggleWip(false)}>
                        Lift, let the client see it again
                      </Button>
                    </>
                  ) : (
                    <>
                      <Label className="text-xs">Message to the client (optional)</Label>
                      <Input
                        value={wipNote}
                        onChange={(e) => setWipNote(e.target.value)}
                        placeholder="e.g. Adding a few more creators, back to you Tuesday"
                      />
                      <Button variant="secondary" disabled={busy} onClick={() => toggleWip(true)}>
                        <Construction className="mr-1 h-4 w-4" />
                        Park it
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Client share — from internal approval onwards.
                'sent' is included because the proposal moves there automatically once the
                client's agreement + advance clear, and the link is still needed then: it
                becomes the "log in to view & approve" handoff. Gating on
                internally_approved alone made the card vanish at the exact moment the
                client was most likely to ask for the link again. */}
            {viewer.is_operator && (status === 'internally_approved' || status === 'sent') && (
              <Card className="border-emerald-500/30 bg-emerald-500/5">
                <CardHeader>
                  <CardTitle>Client share link</CardTitle>
                  <CardDescription>
                    {status === 'sent'
                      ? 'Commercials cleared. The link no longer shows creators. It now asks the client to log in, and the proposal is live in their account.'
                      : 'Internally approved. Share with the client - they see samples + a sign/pay gate.'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-md border bg-background p-3">
                      <div className="text-sm font-medium">Sales link</div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        5 creators shown, the rest locked until the agreement is signed and the
                        advance is paid. Needs paperwork attached first.
                      </p>
                      <Button size="sm" className="mt-2" disabled={busy} onClick={() => genShare('gated')}>
                        <Send className="mr-1 h-4 w-4" />
                        {shareMode === 'gated' && shareUrl ? 'Regenerate' : 'Generate sales link'}
                      </Button>
                    </div>
                    <div className="rounded-md border bg-background p-3">
                      <div className="text-sm font-medium">Quotation link</div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Full roster and pricing straight away, no paperwork needed. The prospect
                        picks deliverables and confirms. Expires in 30 days.
                      </p>
                      <Button size="sm" variant="outline" className="mt-2" disabled={busy}
                        onClick={() => genShare('open')}>
                        <Send className="mr-1 h-4 w-4" />
                        {shareMode === 'open' && shareUrl ? 'Regenerate' : 'Generate quote link'}
                      </Button>
                    </div>
                  </div>

                  {shareUrl && (
                    <div className="rounded-md border bg-background p-2 text-xs break-all">
                      <span className="mr-2 rounded bg-muted px-1.5 py-0.5 font-medium">
                        {shareMode === 'open' ? 'Quotation' : 'Sales'}
                      </span>
                      {shareUrl}
                      <div className="text-muted-foreground mt-1">Copied to clipboard.</div>
                    </div>
                  )}

                  {/* These links are authorised by the URL alone. Once one has been forwarded
                      past the person we sent it to, revoking is the only way to take the
                      roster and its prices back. */}
                  <Button size="sm" variant="ghost" disabled={busy} onClick={revokeShare}
                    className="text-destructive hover:text-destructive">
                    Revoke all links for this proposal
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Priced add-on — available at every stage before the client has decided.
                It used to appear only on internally_approved and sent, which meant the card
                vanished the moment a client opened the proposal: exactly when someone asks
                for boosting rights and we need to price them. */}
            {viewer.is_operator && ['draft', 'building', 'internal_changes_requested',
              'pending_internal_review', 'internally_approved', 'sent', 'in_review',
              'more_requested'].includes(status) && (
              <PriceModifierCard
                proposalId={proposalId}
                creators={(ws.influencers || []).map((inf: any) => ({
                  id: String(inf.id),
                  username: inf.username,
                  assigned_deliverables: inf.assigned_deliverables || [],
                }))}
                onChanged={load}
              />
            )}

            {/* Approval chain builder */}
            <Card>
              <CardHeader>
                <CardTitle>Approval chain</CardTitle>
                <CardDescription>Maker (talent manager) → these approvers → client send.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {canEditChain ? (
                  <>
                    {steps.map((s, i) => (
                      <div key={i} className="flex items-center gap-2 rounded-md border p-2">
                        <span className="w-5 text-xs text-muted-foreground">{i + 1}</span>
                        <Select value={s.approver_role || ''} onValueChange={(v: string) => setSteps((p) => p.map((x, j) => j === i ? { ...x, approver_role: v } : x))}>
                          <SelectTrigger className="h-8 flex-1"><SelectValue placeholder="Role" /></SelectTrigger>
                          <SelectContent>{APPROVER_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent>
                        </Select>
                        <Button size="icon" variant="ghost" disabled={i === 0} onClick={() => setSteps((p) => { const a = [...p]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; return a })}><ArrowUp className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" disabled={i === steps.length - 1} onClick={() => setSteps((p) => { const a = [...p]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; return a })}><ArrowDown className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => setSteps((p) => p.filter((_, j) => j !== i))}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setSteps((p) => [...p, { approver_role: 'cofounder' }])}><Plus className="mr-1 h-3.5 w-3.5" />Step</Button>
                      <Button size="sm" disabled={busy || steps.length === 0}
                        onClick={() => run(() => proposalApprovalApi.setChain(proposalId, steps.map((s, i) => ({ step_order: i + 1, approver_role: s.approver_role, approver_user_id: s.approver_user_id, name: s.name }))))}>
                        Save chain
                      </Button>
                    </div>
                  </>
                ) : (
                  // Read-only chain view (non-operators, or locked once review starts)
                  <ol className="space-y-1.5">
                    {(chain?.steps || steps).map((s: any, i: number) => {
                      const isCurrent = chain?.current_approval_step === (s.step_order ?? i + 1)
                      return (
                        <li key={i} className={`flex items-center gap-2 rounded-md border p-2 text-sm ${isCurrent ? 'border-amber-500/40 bg-amber-500/5' : ''}`}>
                          <span className="w-5 text-xs text-muted-foreground">{s.step_order ?? i + 1}</span>
                          <span className="capitalize flex-1">{(s.approver_role || '').replace(/_/g, ' ') || 'Approver'}</span>
                          {isCurrent && <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">current</Badge>}
                        </li>
                      )
                    })}
                    {(chain?.steps || steps).length === 0 && <li className="text-sm text-muted-foreground">No approval steps yet.</li>}
                  </ol>
                )}
              </CardContent>
            </Card>

            {/* Approver actions (during review) */}
            {viewer.is_current_approver && status === 'pending_internal_review' && (
              <Card>
                <CardHeader><CardTitle>Approver - step {chain?.current_approval_step}</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <Textarea placeholder="Approval note (optional)" value={approveNotes} onChange={(e) => setApproveNotes(e.target.value)} />
                  <Button className="w-full" disabled={busy} onClick={() => run(async () => { await proposalApprovalApi.approveStep(proposalId, approveNotes || undefined); setApproveNotes('') })}>
                    <CheckCircle2 className="mr-1 h-4 w-4" /> Approve this step
                  </Button>
                  <Textarea placeholder="Send-back reason (required)" value={sendBackNotes} onChange={(e) => setSendBackNotes(e.target.value)} />
                  <Button variant="outline" className="w-full" disabled={busy || !sendBackNotes.trim()}
                    onClick={() => run(async () => { await proposalApprovalApi.sendBack(proposalId, sendBackNotes); setSendBackNotes('') })}>
                    <RotateCcw className="mr-1 h-4 w-4" /> Send back to talent manager
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* History */}
            <Card>
              <CardHeader><CardTitle>History</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {(chain?.history || []).length === 0 && <p className="text-sm text-muted-foreground">No activity yet</p>}
                {(chain?.history || []).map((h: any, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-sm border-l-2 pl-3 py-0.5">
                    <span className="font-medium capitalize">{String(h.action).replace('_', ' ')}</span>
                    <span className="text-muted-foreground">{h.approver_name || ''}{h.step_order ? ` · step ${h.step_order}` : ''}{h.notes ? ` - ${h.notes}` : ''}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Client commercial gate - agreement + invoice, surfaced at the send-to-client stage */}
        {viewer.is_operator && ws.team_id && (status === 'internally_approved' || status === 'sent') && (
          <Card>
            <CardHeader>
              <CardTitle>Client commercial - agreement & invoice</CardTitle>
              <CardDescription>
                Upload + send the agreement and create the advance invoice here. The client signs &amp; pays on the share link;
                the full influencer list unlocks only once the agreement is <strong>signed</strong> and the advance invoice is <strong>paid</strong>.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ClientCommercialTab teamId={ws.team_id} proposalId={proposalId} />
              {/* The way out for a client who is onboarded but slow to sign. */}
              <GateOverrideCard
                proposalId={proposalId}
                override={!!ws.gate_override}
                overrideBy={ws.gate_override_by_email}
                overrideReason={ws.gate_override_reason}
                onChanged={() => load()}
              />
            </CardContent>
          </Card>
        )}
      </div>
      <EditBookingDialog
        proposalId={proposalId}
        row={editingBooking}
        productMode={isBarterProposal || !!editingBooking?.paid_in_product}
        onOpenChange={(o) => { if (!o) setEditingBooking(null) }}
        onSaved={load}
      />
      <TmAddCreatorsDialog
        proposalId={proposalId}
        open={showPicker}
        onOpenChange={setShowPicker}
        onAdded={() => load()}
        /* A barter proposal pays in product, so the picker opens narrowed to the creators
           who have said they would consider one. */
        isBarter={isBarterProposal}
        productAllowance={productAllowance}
      />
    </SuperadminLayout>
  )
}
