'use client'

/** The access pass that fills in as a brand signs up (MetalForge Event Pass). Loaded only on wide screens. */
import * as React from 'react'
import dynamic from 'next/dynamic'

const EventPass = dynamic(() => import('@/components/pass3d/EventPass').then((m) => m.EventPass as React.ComponentType<Record<string, unknown>>), { ssr: false })

class Quiet extends React.Component<{ children: React.ReactNode }, { off: boolean }> {
  state = { off: false }
  static getDerivedStateFromError() { return { off: true } }
  render() { return this.state.off ? null : this.props.children }
}

const webgl = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }

export interface PassInfo { name: string; brand: string; step: number; of: number }

export function Pass3D({ name, brand, step, of }: PassInfo) {
  const [show, setShow] = React.useState(false)
  const [printed, setPrinted] = React.useState(false) // hidden until the card has its artwork
  React.useEffect(() => {
    const on = () => setPrinted(true)
    window.addEventListener('pass-printed', on)
    return () => window.removeEventListener('pass-printed', on)
  }, [])
  // Typing redraws the card's print, so it waits for a short pause.
  const [print, setPrint] = React.useState({ name, brand })
  React.useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const read = () => setShow(mq.matches && webgl())
    read(); mq.addEventListener('change', read)
    return () => mq.removeEventListener('change', read)
  }, [])
  React.useEffect(() => { const t = setTimeout(() => setPrint({ name, brand }), 260); return () => clearTimeout(t) }, [name, brand])
  if (!show) return null
  const words = (print.name.trim() || 'Your name').split(/\s+/)
  const two = words.length > 1 ? `${words[0]}\n${words.slice(1).join(' ')}` : words[0]
  return (
    <Quiet>
      <div className={`absolute inset-0 transition-opacity duration-500 ${printed ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true">
        <EventPass name={two} role={print.brand ? `@${print.brand}` : 'Your brand'} season={String(new Date().getFullYear() + (new Date().getMonth() > 10 ? 1 : 0))}
          lanyardWord="FOLLOWING" label="Access" number={`${step} of ${of}`} stamp="FOLLOWING.AE" appearance="light" breeze={0.25} />
      </div>
    </Quiet>
  )
}
