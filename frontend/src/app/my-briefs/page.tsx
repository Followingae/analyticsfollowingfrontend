'use client'

import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { MyBriefs } from '@/components/brand/review/MyBriefs'

/** /my-briefs: a brand's own campaign briefs, and a new one. */
export default function MyBriefsPage() {
  return (
    <AuthGuard>
      <BrandUserInterface><MyBriefs /></BrandUserInterface>
    </AuthGuard>
  )
}
