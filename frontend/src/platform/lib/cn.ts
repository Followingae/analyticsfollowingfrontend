import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const merge = extendTailwindMerge<'dur' | 'layerz'>({
  extend: {
    theme: {
      text: ['display', 'title', 'heading', 'body', 'reading', 'small', 'label', 'caption'],
      spacing: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 'inset-page', 'inset-panel', 'inset-row', 'row', 'row-2', 'row-s', 'row-head', 'control', 'control-sm', 'control-lg', 'field', 'field-sm', 'chip', 'cell', 'face-row', 'topbar', 'phonenav'],
      radius: ['control', 'card', 'sheet'], shadow: ['e1', 'e2'], ease: ['standard', 'emphasis'],
    },
    classGroups: {
      'font-size': ['figure-xl', 'figure-l', 'figure-m', 'figure-s', 'text-cell'],
      dur: ['dur-instant', 'dur-fast', 'dur-base', 'dur-slow'],
      layerz: ['z-topbar', 'z-float', 'z-overlay', 'z-popover', 'z-toast', 'z-tooltip'],
    },
    conflictingClassGroups: { 'font-size': ['leading', 'tracking', 'font-weight'], dur: ['duration'], layerz: ['z'] },
  },
})
/** The only class joiner of the platform. The stock one drops the size in cn('text-title text-ink-3'). */
export const cn = (...inputs: ClassValue[]): string => merge(clsx(inputs))
