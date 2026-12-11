'use client'

import { Suspense, use } from 'react'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { PostDeep } from '@/components/ss/modules/account/PostDeep'

/** /intelligence/post/[shortcode]: one of the brand's own posts in full. */
export default function Page({ params }: { params: Promise<{ shortcode: string }> }) {
  const { shortcode } = use(params)
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><PostDeep shortcode={decodeURIComponent(shortcode)} /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}
