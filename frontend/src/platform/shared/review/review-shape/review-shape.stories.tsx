import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, BRAND_CO, failed, LONG_NAME, ready } from '@/platform/kit/fixtures/core'
import { pin, shape } from '@/platform/kit/fixtures/domain'
import type { ShapeData } from './review-shape.types'
import { ReviewShape, ReviewShapeSkeleton } from './review-shape'

export default defineStories({
  id: 'shared/review/review-shape', layer: 'shared', covers: ['07:review-shape', '07:draft-shape', '07:story-frames-shape', '07:post-live-proof-shape', '07:visit-proof-shape', '07:ugc-files-shape'],
  do: ['Covers the five shapes: the story of each is named after it.'],
  stories: {
    default: { width: 'panel', render: () => <ReviewShape read={ready(shape('draft'))} pins={[pin(0)]} onPin={() => undefined} first /> },
    'story-frames': { width: 'panel', render: () => <ReviewShape read={ready(shape('story_frames'))} /> },
    'post-live-proof': { width: 'panel', render: () => <ReviewShape read={ready(shape('post_live_proof'))} onCompare={() => undefined} /> },
    'visit-proof': { width: 'panel', render: () => <ReviewShape read={ready(shape('visit_proof'))} /> },
    'ugc-files': { width: 'panel', render: () => <ReviewShape read={ready(shape('ugc_files'))} onDownload={() => undefined} /> },
    loading: { width: 'panel', render: () => <ReviewShapeSkeleton shape="draft" /> },
    failed: { width: 'panel', render: () => <ReviewShape read={failed<ShapeData>()} /> },
    'long-name': { width: 'panel', render: () => <ReviewShape read={ready<ShapeData>({ id: 'item_long', shape: 'visit_proof', deliverable: LONG_NAME, version: 1, branch: LONG_NAME, slot: at(-2, '20:00'), checkedInAt: at(-2, '20:05'), photos: [], report: { venue: BRAND_CO, words: `${LONG_NAME} ${LONG_NAME}`, at: at(-2, '22:00') }, checked: false })} /> },
    arabic: { width: 'panel', render: () => <ReviewShape read={ready<ShapeData>({ id: 'item_ar', shape: 'visit_proof', deliverable: 'Visit', version: 1, branch: ARABIC_NAME, slot: at(-2, '20:00'), checkedInAt: at(-2, '20:05'), photos: [], report: { venue: BRAND_CO, words: ARABIC_LINE, at: null }, checked: true })} /> },
    'no-data': { width: 'panel', render: () => <ReviewShape read={ready<ShapeData>({ id: 'item_none', shape: 'post_live_proof', deliverable: 'Reel 1 of 2', version: 1, channel: 'instagram', href: null, broken: true, postedAt: null, screenshot: null, insights: null, checked: false })} /> },
    phone: { width: 'panel', render: () => <ReviewShape read={ready<ShapeData>({ ...shape('draft'), preparing: true })} /> },
  },
})
