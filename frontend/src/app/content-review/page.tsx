'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { MerchantShell } from '@/components/merchant/MerchantShell'
import { ReviewQueue } from '@/components/brand/review/ReviewQueue'
import { merchantApi } from '@/services/merchantApi'

/** /content-review: one queue of everything waiting on a brand. ?item=kind:id opens that piece. */
function MerchantFrame({ children }: { children: React.ReactNode }) {
  const [m, setM] = useState<{ name: string; logo_url: string | null } | null>(null)
  useEffect(() => { merchantApi.home().then(h => setM(h.merchant)).catch(() => setM(null)) }, [])
  return <MerchantShell name={m?.name || ' '} logoUrl={m?.logo_url} subtitle="Review" className="lg:overflow-y-auto">{children}</MerchantShell>
}

function Page() {
  const q = useSearchParams()
  const queue = <ReviewQueue initialItem={q.get('item')} />
  return (
    <AuthGuard>
      {q.get('shell') === 'merchant' ? <MerchantFrame>{queue}</MerchantFrame> : <BrandUserInterface>{queue}</BrandUserInterface>}
    </AuthGuard>
  )
}

export default function ContentReviewPage() {
  return <Suspense fallback={null}><Page /></Suspense>
}
