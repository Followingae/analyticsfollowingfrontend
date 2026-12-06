'use client'

/** Everything logged on this campaign, newest first. */

import { useParams } from 'next/navigation'
import { LogBoard } from '@/components/log/LogBoard'

export default function CampaignLogTab() {
  const campaignId = useParams().campaignId as string
  return <LogBoard campaignId={campaignId} />
}
