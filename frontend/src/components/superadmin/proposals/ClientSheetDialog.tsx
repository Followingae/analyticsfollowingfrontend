'use client'

/**
 * Add creators from a client sheet. Paste or upload, choose a margin, check, add.
 * Creators wait out of the client's sight; the server adds each one to the proposal when
 * its analytics complete. Analytics spend is confirmed first. Nothing is sent to anyone.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, RotateCcw, Upload } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useConfirm } from '@/components/console/confirm'
import {
  parseSheet, proposalToolsApi, type SheetPreview, type WaitingRow,
} from '@/services/proposalToolsApi'

const STATE_LABEL: Record<WaitingRow['state'], string> = {
  waiting: 'Waiting for analytics', added: 'On the proposal', refused: 'Not added', failed: 'Analytics failed',
}

export function ClientSheetDialog({ proposalId, open, onOpenChange, onAdded }: {
  proposalId: string; open: boolean; onOpenChange: (v: boolean) => void; onAdded: () => void
}) {
  const confirm = useConfirm()
  const [text, setText] = useState('')
  const [margin, setMargin] = useState('')
  const [preview, setPreview] = useState<SheetPreview | null>(null)
  const [busy, setBusy] = useState(false)
  const [waiting, setWaiting] = useState<WaitingRow[]>([])
  const added = useRef(onAdded)
  added.current = onAdded

  const loadWaiting = useCallback(async () => {
    try { setWaiting((await proposalToolsApi.rows(proposalId)).rows) } catch { /* shown empty */ }
  }, [proposalId])

  useEffect(() => { if (open) void loadWaiting() }, [open, loadWaiting])
  // While creators wait, look again every 20 seconds; the server adds them as they finish.
  useEffect(() => {
    if (!open || !waiting.some((w) => w.state === 'waiting')) return
    const t = setInterval(() => { void loadWaiting(); added.current() }, 20000)
    return () => clearInterval(t)
  }, [open, waiting, loadWaiting])

  const rows = parseSheet(text)
  const pct = Number(margin)
  const marginOk = margin !== '' && pct >= 0 && pct < 90

  const check = async () => {
    setBusy(true)
    try { setPreview(await proposalToolsApi.preview(proposalId, rows, pct)) }
    catch (e) { toast.error((e as Error).message) }
    finally { setBusy(false) }
  }

  const add = async () => {
    if (!preview) return
    if (preview.needs_analytics > 0) {
      const ok = await confirm({
        kind: 'routine',
        title: `Run analytics for ${preview.needs_analytics} creator${preview.needs_analytics === 1 ? '' : 's'}?`,
        body: 'This spends on data. Each creator stays off the proposal until their analytics complete, then appears on it.',
        confirmLabel: 'Run analytics and add',
      })
      if (!ok) return
    }
    setBusy(true)
    try {
      const r = await proposalToolsApi.apply(proposalId, rows, pct, preview.needs_analytics > 0)
      toast.success(`${r.queued} creators taken in, ${r.revealed} already on the proposal`)
      setPreview(null)
      setText('')
      onAdded()
      await loadWaiting()
    } catch (e) { toast.error((e as Error).message) }
    finally { setBusy(false) }
  }

  const retry = async () => {
    try {
      const r = await proposalToolsApi.retry(proposalId)
      toast.success(`${r.retried} sent back to analytics`)
      await loadWaiting()
    } catch (e) { toast.error((e as Error).message) }
  }

  const onFile = async (f?: File | null) => {
    if (f) { setText(await f.text()); setPreview(null) }
  }

  const failed = waiting.filter((w) => w.state === 'failed').length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add creators from a client sheet</DialogTitle>
          <DialogDescription>
            One creator per row: handle, price, currency, deliverable, note. The price is our cost.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="sheet-text">Paste from the sheet</Label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                <Upload className="h-4 w-4" /> Upload CSV
                <input type="file" accept=".csv,.tsv,.txt" className="sr-only"
                       onChange={(e) => onFile(e.target.files?.[0])} />
              </label>
            </div>
            <Textarea id="sheet-text" rows={6} value={text} className="font-mono text-xs"
                      onChange={(e) => { setText(e.target.value); setPreview(null) }} />
            <p className="text-xs text-muted-foreground">{rows.length} rows read</p>
          </div>

          <div className="flex items-end gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sheet-margin">Margin %</Label>
              <Input id="sheet-margin" type="number" min={0} max={89} className="w-28" value={margin}
                     onChange={(e) => { setMargin(e.target.value); setPreview(null) }} />
            </div>
            <Button variant="outline" disabled={busy || !rows.length || !marginOk} onClick={check}>
              {busy && !preview ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}
              Check the sheet
            </Button>
          </div>

          {preview && (
            <div className="rounded-lg border">
              <div className="max-h-64 overflow-y-auto divide-y text-sm">
                {preview.rows.map((r, i) => (
                  <div key={`${r.handle}-${i}`} className="flex items-center gap-3 px-3 py-2">
                    <span className="min-w-0 flex-1 truncate">@{r.handle || '?'}</span>
                    {r.error ? (
                      <span className="text-xs text-destructive">{r.error}</span>
                    ) : (
                      <>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          cost {r.cost_aed?.toLocaleString()} / sell {r.sell_aed?.toLocaleString()} AED
                        </span>
                        <Badge variant="outline">
                          {!r.in_database ? 'New' : r.measured ? 'Measured' : 'Needs analytics'}
                        </Badge>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {waiting.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">From earlier sheets</p>
                {failed > 0 && (
                  <Button size="sm" variant="ghost" onClick={retry}>
                    <RotateCcw className="mr-1.5 h-4 w-4" /> Retry failed ({failed})
                  </Button>
                )}
              </div>
              <div className="max-h-48 overflow-y-auto divide-y rounded-lg border text-sm">
                {waiting.map((w) => (
                  <div key={w.username} className="flex items-center gap-3 px-3 py-2">
                    <span className="min-w-0 flex-1 truncate">@{w.username}</span>
                    <span className="text-xs text-muted-foreground">
                      {STATE_LABEL[w.state]}{w.reason ? `: ${w.reason}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>
          <Button disabled={busy || !preview || preview.ready === 0} onClick={add}>
            {busy && preview ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}
            Add {preview?.ready ?? 0} creators
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
