import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, LONG_NAME, OMAR } from '@/platform/kit/fixtures/core'
import { pin, VERSIONS } from '@/platform/kit/fixtures/domain'
import { VersionCompare, VersionCompareSkeleton } from './version-compare'

export default defineStories({
  id: 'shared/review/version-compare', layer: 'shared', covers: ['07:version-compare'],
  stories: {
    default: { width: 'fill', render: () => <VersionCompare label="Versions of Reel 1 of 2" versions={VERSIONS} left="v1" right="v2" between={{ by: 'client', at: at(-2, '11:20'), note: 'Start with the product, then the view.', pins: [pin(0), pin(1)] }} onClose={() => undefined} /> },
    three: { width: 'fill', render: () => <VersionCompare label="Versions of Reel 1 of 2" versions={[...VERSIONS, { ...VERSIONS[1], id: 'v3', number: 3, uploadedAt: at(0, '09:10') }]} left="v2" right="v3" onPick={() => undefined} between={null} onClose={() => undefined} /> },
    loading: { width: 'fill', render: () => <VersionCompareSkeleton /> },
    'long-name': { width: 'fill', render: () => <VersionCompare label={LONG_NAME} versions={VERSIONS} left="v1" right="v2" between={{ by: OMAR, at: at(-2, '11:20'), note: `${LONG_NAME} ${LONG_NAME} ${LONG_NAME}`, pins: [pin(0, { note: LONG_NAME })] }} onClose={() => undefined} /> },
    arabic: { width: 'fill', render: () => <VersionCompare label="Versions of Reel 1 of 2" versions={VERSIONS.map((v) => ({ ...v, caption: ARABIC_LINE }))} left="v1" right="v2" between={{ by: 'client', at: at(-2, '11:20'), note: ARABIC_LINE, pins: [] }} onClose={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <VersionCompare label="Versions of Reel 1 of 2" versions={VERSIONS.map((v) => ({ ...v, caption: null }))} left="v1" right="v2" between={null} onClose={() => undefined} /> },
    phone: { width: 'panel', render: () => <VersionCompare label="Versions of Reel 1 of 2" versions={VERSIONS} left="v1" right="v2" form="toggle" between={{ by: 'client', at: at(-2, '11:20'), note: 'Start with the product.', pins: [pin(0)] }} onClose={() => undefined} /> },
  },
})
