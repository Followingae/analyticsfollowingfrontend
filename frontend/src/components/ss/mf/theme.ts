'use client'

/**
 * The app theme for pieces that cannot read CSS variables (shaders, canvas pictures). next-themes
 * resolves 'system' for us; before mount it reports light, which is also what the server renders.
 */
import * as React from 'react'
import { useTheme } from 'next-themes'

export function useIsDark(): boolean {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  return mounted && resolvedTheme === 'dark'
}
