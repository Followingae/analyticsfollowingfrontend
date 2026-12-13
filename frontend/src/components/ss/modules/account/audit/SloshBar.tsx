'use client'

/**
 * MetalForge Progress (slosh style, lime) as a share meter: the liquid fills to `value`%,
 * with a marker for the benchmark. Still CSS bar for reduced motion or no WebGPU.
 */
import * as React from 'react'
import dynamic from 'next/dynamic'
import { prefersReducedMotion } from '../../../mf/loader'
import { useIsDark } from '../../../mf/theme'

const ProgressBar = dynamic(() => import('../../../mf/gen/ProgressBar'), { ssr: false })

export function SloshBar({ value, marker, markerLabel }: { value: number; marker?: number | null; markerLabel?: string }) {
  const dark = useIsDark()
  const [live, setLive] = React.useState(false)
  React.useEffect(() => {
    // Only the shader when a real GPU adapter answers; otherwise the still bar, never an error line.
    let on = true
    const gpu = (navigator as unknown as { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu
    if (prefersReducedMotion() || !gpu) return
    gpu.requestAdapter().then((ad) => { if (on && ad) setLive(true) }).catch(() => {})
    return () => { on = false }
  }, [])
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className="relative w-full">
      {live ? (
        <ProgressBar key={dark ? 'd' : 'l'} progress={v / 100} style={1} showsContent={false}
          colors={dark ? { track: '#232323' } : { track: '#eef0e8' }} />
      ) : (
        <div className="h-5 w-full overflow-hidden rounded-full bg-[var(--stage)]">
          <div className="h-full rounded-full bg-[var(--lime)]" style={{ width: `${v}%` }} />
        </div>
      )}
      {marker != null && (
        <div className="pointer-events-none absolute inset-y-[-6px] flex flex-col items-center" style={{ left: `${Math.max(0, Math.min(100, marker))}%`, transform: 'translateX(-50%)' }}>
          <span className="h-full w-[3px] rounded-full bg-[var(--ink)]" />
          {markerLabel && <span className="absolute top-full mt-1.5 whitespace-nowrap text-[12px] font-bold">{markerLabel}</span>}
        </div>
      )}
    </div>
  )
}
