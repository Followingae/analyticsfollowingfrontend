import { cn } from '@/platform/lib/cn'
import type { StubProps, StubSize } from './stub.types'

const BOX: Record<StubSize, string> = {
  text: 'inline-flex w-fit min-h-s5',
  chip: 'inline-flex w-fit min-h-chip',
  control: 'inline-flex w-fit min-h-control',
  field: 'flex w-full min-h-field',
  row: 'flex w-full min-h-row',
  'row-2': 'flex w-full min-h-row-2',
  bar: 'flex w-full min-h-topbar',
  tile: 'flex w-full min-h-24',
  block: 'flex w-full min-h-40',
  panel: 'flex w-full min-h-60',
  page: 'flex w-full min-h-120',
}
/** Small ones say their name on one line. From a tile on the parts stand under the name. */
const TALL: ReadonlySet<StubSize> = new Set(['tile', 'block', 'panel', 'page'])

/** Not built yet: a hairline box with the name of what will stand here, at its height, with its parts. It has no look of its own to keep. */
export function Stub({ name, size = 'block', parts, children }: StubProps) {
  const tall = TALL.has(size) || children !== undefined
  return (
    <div data-fp-stub={name} className={cn('max-w-full min-w-0 gap-s2 overflow-hidden rounded-control border border-line-strong bg-surface px-s3 py-s1 text-caption text-ink-2', BOX[size], tall ? 'flex-col items-stretch justify-start py-s3' : 'items-center')}>
      <span className="flex min-w-0 items-baseline gap-s2">
        <span className="truncate text-label text-ink">{name}</span>
        {parts === undefined || parts.length === 0 ? null : <span className="min-w-0 truncate">{parts.join(', ')}</span>}
      </span>
      {children === undefined ? null : <div className="flex min-w-0 flex-col gap-s2">{children}</div>}
    </div>
  )
}
