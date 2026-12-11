'use client'

import { Suspense } from 'react'
import { useParams } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { MentionDeep } from '@/components/ss/modules/mentions/MentionDeep'

/** /mentions/[id]: one mention in full. */
export default function Page() {
  const { id } = useParams<{ id: string }>()
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><MentionDeep id={decodeURIComponent(id)} /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}
