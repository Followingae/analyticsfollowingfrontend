'use client'

/**
 * "Intro to messages": tell a brand how creator messages work (5 Dec 2026).
 *
 * Lives in the client screen's Email them menu with every other client email, and only shows
 * for a brand with an App campaign running. Opens on a dry run so the operator sees who it
 * goes to before anything leaves, and can read the email itself first.
 */

import { useCallback, useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Row } from '@/components/console/primitives'
import { API_CONFIG, getAuthHeaders } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'

export interface IntroPreview {
  eligible: boolean
  campaigns: string[]
  subject: string
  client: string
  would_send_to?: string[]
  html?: string
  sent?: number
  failed?: Array<{ to: string; why: string }>
}

export async function introMessagesEmail(teamId: string, body: Record<string, unknown>): Promise<IntroPreview> {
  const res = await fetchWithAuth(`${API_CONFIG.BASE_URL}/api/v1/admin/fa/messages/intro-email/${teamId}`, {
    method: 'POST',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.detail || 'Could not reach the email')
  return json.data as IntroPreview
}

export function IntroMessagesEmailDialog({ teamId, clientName, onClose }: {
  teamId: string; clientName: string; onClose: () => void
}) {
  const [preview, setPreview] = useState<IntroPreview | null>(null)
  const [to, setTo] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)

  const list = () => (to.trim() ? to.split(',').map((x) => x.trim()).filter(Boolean) : undefined)

  const load = useCallback(async () => {
    setBusy(true); setFailed(null)
    try { setPreview(await introMessagesEmail(teamId, { dry_run: true, with_html: true, to: list() })) }
    catch (e) { setFailed((e as Error).message) }
    finally { setBusy(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId, to])

  useEffect(() => { void load() }, [load])

  const send = async () => {
    setBusy(true)
    try {
      const r = await introMessagesEmail(teamId, { to: list() })
      const n = r.sent ?? 0
      if (n > 0) toast.success(`Sent to ${n === 1 ? 'one person' : `${n} people`}`, { description: r.subject })
      else toast.error('Nothing sent', { description: r.failed?.[0]?.why })
      onClose()
    } catch (e) { toast.error((e as Error).message) }
    finally { setBusy(false) }
  }

  const openPreview = () => {
    if (!preview?.html) return
    const w = window.open('', '_blank')
    if (w) { w.document.write(preview.html); w.document.close() }
  }

  const who = preview?.would_send_to ?? []

  return (
    <AlertDialog open onOpenChange={(v: boolean) => { if (!v) onClose() }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Introduce messages to {clientName}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-ds-3 text-[13px]">
              <p>
                One email that explains how they can message their approved creators: Message
                on the creator, replies in the app, the Messages button on every page, and
                contact details kept off.
              </p>

              {failed && <p className="text-destructive">{failed}</p>}

              {preview && (
                <div className="rounded-ds-lg border border-black/[0.06] p-3 dark:border-white/[0.08]">
                  <Row
                    tone="neutral"
                    title={<span className="text-[13px]">{preview.subject}</span>}
                    meta={
                      (who.length ? `To ${who.join(', ')}` : 'Nobody on this client has an email address')
                      + (preview.campaigns.length ? `  ·  Running: ${preview.campaigns.join(', ')}` : '')
                    }
                  />
                  {preview.html ? (
                    <button type="button" onClick={openPreview}
                            className="mt-2 text-[12.5px] font-medium text-foreground underline underline-offset-4">
                      Read the email first
                    </button>
                  ) : null}
                </div>
              )}

              {preview && !preview.eligible && (
                <p className="text-destructive">They have no App campaign running, so there is nothing to introduce yet.</p>
              )}

              <div>
                <Label htmlFor="intro-to" className="text-[12.5px]">Send to</Label>
                <Input id="intro-to" value={to} onChange={(e) => setTo(e.target.value)}
                       placeholder="Leave blank for their team" className="mt-1.5" onBlur={load} />
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Not yet</AlertDialogCancel>
          <Button onClick={send} disabled={busy || !who.length || !preview?.eligible}>
            {busy ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
            Send it
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
