'use client'

/**
 * The Log: the agency's hand-kept record of what clients asked and what happened.
 * Replaces Requests. The team talks on WhatsApp and logs here by hand.
 */

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AuthGuard } from '@/components/AuthGuard'
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Button } from '@/components/ui/button'
import { PageHead } from '@/components/console/primitives'
import { LogBoard } from '@/components/log/LogBoard'

export default function LogPage() {
  const [open, setOpen] = useState(false)
  return (
    <AuthGuard requireAuth>
      <SuperadminLayout>
        <div className="space-y-6">
          <PageHead
            title="Log"
            sub="What clients asked, Asks to colleagues, tasks, notes and decisions. Who owns each, by when."
            action={<div className="flex gap-2">
              <Button variant="outline" asChild><a href="/work/briefs">Brand briefs</a></Button>
              <Button onClick={() => setOpen(true)}>
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Quick log
              </Button>
            </div>}
          />
          <LogBoard logOpen={open} onLogOpenChange={setOpen} />
        </div>
      </SuperadminLayout>
    </AuthGuard>
  )
}
