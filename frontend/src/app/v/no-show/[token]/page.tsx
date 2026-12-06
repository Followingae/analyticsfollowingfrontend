'use client'

/**
 * Report a no-show, /v/no-show/{token}. No login. Open for 24 hours after a visit was
 * recorded without a QR scan. A report never releases anyone: it goes to the team.
 */

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { API_CONFIG } from '@/config/api'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, AlertCircle, Check } from 'lucide-react'

const BASE = `${API_CONFIG.BASE_URL}/api/v1/public/venue/no-show`

interface NoShowData {
  creator: { instagram_username: string | null; full_name: string | null; avatar_url: string | null }
  campaign: { name: string | null }
  venue: { name: string | null }
  visited_at: string | null
  reported_at: string | null
  open_until: string | null
  can_report: boolean
}

export default function ReportNoShowPage() {
  const params = useParams()
  const token = String(params?.token || '')
  const [data, setData] = useState<NoShowData | null>(null)
  const [loading, setLoading] = useState(true)
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const res = await fetch(`${BASE}/${token}`)
      setData(res.ok ? (await res.json())?.data ?? null : null)
    } catch {
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  const report = async () => {
    setSending(true)
    setError(null)
    try {
      const res = await fetch(`${BASE}/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: note.trim() }),
      })
      const body = await res.json().catch(() => null)
      if (body?.data) setData(body.data)
      if (!res.ok || body?.success === false) setError(body?.message || body?.detail || 'Could not send the report.')
    } catch {
      setError('Network problem. Check the connection and try again.')
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </main>
    )
  }

  if (!data) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background px-6 text-center">
        <AlertCircle className="h-8 w-8 text-muted-foreground" />
        <h1 className="text-lg font-semibold">Link isn&apos;t recognised</h1>
        <p className="text-sm text-muted-foreground">Please contact Following.</p>
      </main>
    )
  }

  const handle = data.creator.instagram_username ? `@${data.creator.instagram_username}` : 'Creator'

  return (
    <main className="min-h-screen bg-background px-6 py-10">
      <div className="mx-auto max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          {data.creator.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.creator.avatar_url} alt="" className="h-24 w-24 rounded-full object-cover" />
          ) : null}
          <h1 className="text-xl font-semibold">{handle}</h1>
          <p className="text-sm text-muted-foreground">
            {data.campaign.name}{data.venue.name ? ` at ${data.venue.name}` : ''}
          </p>
          {data.visited_at && (
            <p className="text-sm">Visit recorded {new Date(data.visited_at).toLocaleString()}</p>
          )}
        </div>

        {data.reported_at ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border p-5 text-center">
            <Check className="h-6 w-6 text-emerald-600" />
            <p className="font-medium">Thank you, we have your report</p>
            <p className="text-sm text-muted-foreground">The Following team will look into it and contact you.</p>
          </div>
        ) : data.can_report ? (
          <div className="space-y-3 rounded-xl border p-5">
            <p className="font-medium">Did this creator not come?</p>
            <p className="text-sm text-muted-foreground">
              Report it here until {data.open_until ? new Date(data.open_until).toLocaleString() : 'the link closes'}.
              After that the visit is final.
            </p>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3}
              placeholder="Anything the team should know (optional)" />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button className="w-full" onClick={report} disabled={sending}>
              {sending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Report a no-show
            </Button>
          </div>
        ) : (
          <div className="rounded-xl border p-5 text-center">
            <p className="font-medium">This link has closed</p>
            <p className="text-sm text-muted-foreground">The visit is final. Please contact Following with any questions.</p>
          </div>
        )}
      </div>
    </main>
  )
}
