import type * as z from 'zod/mini'
import type { Outcome } from '@/platform/data/act'
import type { Read, ReadDef } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { ReviewRules, ReviewWindowSettingProps } from '@/platform/domain/review/review-window-setting'
import type { ReviewWindow } from '@/platform/shared/review/review-window-countdown'

/** What the settings of review are read as. */
export interface ReviewSettingsData {
  rules: ReviewRules
  /** campaign: the client's default, and whether the campaign follows it. */
  inherited: ReviewRules | null
  following: boolean
  deemed: ReviewWindowSettingProps['deemed']
  reminders: ReviewWindowSettingProps['reminders']
  setBy?: ReviewWindowSettingProps['setBy']
}
/** The review settings of a client or of one campaign, whole: the fields, the preview of the window beside them, and the bar that saves.
 *  It owns its form. What it reads, how a preview is counted and where a save goes are given to it as definitions, so it never knows an
 *  address. A save sends only what was touched and says that it reaches what is sent from now on. */
export interface ReviewSettingsProps {
  /** client: the default of a client. campaign: one campaign's own. */
  scope: 'client' | 'campaign'
  /** Whose settings they are. */
  of: EntityRef
  read: Read<ReviewSettingsData>
  /** The rules as the server takes them. */
  schema: z.core.$ZodType<ReviewRules, ReviewRules>
  /** A piece that is sent now with so many working days, as the server counts it. */
  preview: (days: number) => ReadDef<ReviewWindow>
  /** changed: only what was touched. draft: one key for the draft. Answers what the press answered. */
  onSave: (changed: Partial<ReviewRules>, all: ReviewRules, draft: string) => Promise<Outcome>
}
export interface ReviewSettingsSkeletonProps { scope?: ReviewSettingsProps['scope'] }
