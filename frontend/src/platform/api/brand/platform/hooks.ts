'use client'
import { key, type ReadDef } from '@/platform/data/query'
import type { Me } from '@/platform/data/wire.pure'
import * as api from './client'

export const me: ReadDef<Me> = { key: key.viewer, fetch: api.me }
export const areas: ReadDef<readonly string[]> = { key: ['fp', 'areas'], fetch: api.areas }
