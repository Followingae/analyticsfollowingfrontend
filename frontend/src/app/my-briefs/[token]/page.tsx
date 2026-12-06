'use client'

import { useParams } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { BriefFlow } from '@/components/brief/BriefFlow'

/** One of the brand's own briefs, in the same form as the brief link, inside their account. */
export default function MyBriefPage() {
  const token = useParams().token as string
  return (
    <AuthGuard>
      <BrandUserInterface>{token ? <BriefFlow token={token} /> : null}</BrandUserInterface>
    </AuthGuard>
  )
}
