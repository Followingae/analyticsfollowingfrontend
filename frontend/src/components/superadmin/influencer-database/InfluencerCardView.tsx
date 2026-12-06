"use client"

import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { InfluencerCard } from "./InfluencerCard"
import type { MasterInfluencer } from "@/types/influencerDatabase"

interface InfluencerCardViewProps {
  influencers: MasterInfluencer[]
  loading: boolean
  selectedIds: Set<string>
  onSelectionChange: (ids: Set<string>) => void
  onViewDetails: (influencer: MasterInfluencer) => void
  onEditDetails: (influencer: MasterInfluencer) => void
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  onPageChange: (page: number) => void
}

function SkeletonCard() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="aspect-[3/4] w-full rounded-ds-lg" />
      <Skeleton className="h-3 w-2/3" />
      <Skeleton className="h-3 w-1/3" />
    </div>
  )
}

export function InfluencerCardView({
  influencers,
  loading,
  onViewDetails,
  onEditDetails,
  totalCount,
  page,
  pageSize,
  totalPages,
  onPageChange,
}: InfluencerCardViewProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={`skeleton-${i}`} />
        ))}
      </div>
    )
  }

  if (influencers.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-muted-foreground">
        No creator here matches what you asked for.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-ds-3">
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
        {influencers.map((inf) => (
          <InfluencerCard
            key={inf.id}
            influencer={inf}
            onViewDetails={onViewDetails}
            onEditDetails={onEditDetails}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-ds-2">
          <p className="text-ds-caption text-muted-foreground">
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)} of {totalCount}
          </p>
          <div className="flex items-center gap-ds-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="text-ds-caption text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
