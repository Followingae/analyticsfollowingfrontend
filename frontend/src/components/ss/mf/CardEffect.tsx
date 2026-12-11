/**
 * The MetalForge card effect behind each module tile on the home bento.
 *
 * Light: effects/ridge-graphite restyled to lime and graphite. Dark: effects/spike-lime on the
 * app's dark card. Both were generated with MetalForge's generate_code (web) and are kept as
 * returned in ./gen (RidgeGraphiteView.tsx, SpikeLimeView.tsx).
 *
 * Both are generated with animation off, so each is one still frame. We render that frame once
 * from the generated views (393:851, 2x) and ship it as /mfc/cards/{ridge,spike}.webp, because
 * the generated WGSL takes about 50 seconds to compile on a Windows D3D GPU and six tiles would
 * compile it six times. Same pixels, no GPU work in the browser, and the theme switch is pure CSS.
 * To re-export after regenerating: render the view in a 393x851 box at deviceScaleFactor 2 and
 * screenshot it.
 *
 * The frame is stretched to the tile and its top three quarters shown, so the light rises from
 * the bottom of every tile behind the action.
 */
import { cn } from '@/lib/utils'

const LAYER = 'pointer-events-none absolute inset-0 bg-no-repeat [background-position:center_top] [background-size:100%_135%]'

export function CardEffect({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <div className={cn(LAYER, 'bg-[url(/mfc/cards/ridge.webp)] dark:hidden')} />
      <div className={cn(LAYER, 'hidden bg-[url(/mfc/cards/spike.webp)] dark:block')} />
    </div>
  )
}
