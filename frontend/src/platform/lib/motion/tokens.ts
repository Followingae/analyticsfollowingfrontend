/** Seconds and curves, the same as the custom properties. Nobody types a duration or a curve. */
export const DUR = { instant: 0.09, fast: 0.16, base: 0.24, slow: 0.4 } as const
export const EASE = { standard: [0.2, 0, 0, 1], emphasis: [0.16, 1, 0.3, 1] } as const
/** Seconds between neighbours when a page first arrives, and how many of them are staggered. The rest come with the last one. */
export const STAGGER = { row: 0.03, tile: 0.05, column: 0.04 } as const
export const STAGGERED = { row: 12, tile: 8, column: 8 } as const
/** Pixels a thing comes from. */
export const TRAVEL = { row: 8, tile: 12 } as const
/** Everything that arrives has landed by then, in milliseconds. */
export const LANDED_MS = 720
/** When a row, a tile or a column of a first arrival begins, in seconds. */
export const delayOf = (kind: keyof typeof STAGGER, index: number): number => Math.min(index, STAGGERED[kind] - 1) * STAGGER[kind]
