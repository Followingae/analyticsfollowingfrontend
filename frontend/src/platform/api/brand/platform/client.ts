import * as z from 'zod/mini'
import { asApiError, brandCall } from '@/platform/data/http'
import { PATH, openAreas, openMe, type Envelope, type Me } from '@/platform/data/wire.pure'

export const me = async (signal: AbortSignal): Promise<Envelope<Me>> => { const e = await brandCall(z.unknown(), 'GET', PATH.me, { signal }); return { ...e, data: openMe(e.data) } }
export const areas = async (signal: AbortSignal): Promise<Envelope<readonly string[]>> => { const e = await brandCall(z.unknown(), 'GET', PATH.areas, { signal }); return { ...e, data: openAreas(e.data) } }
/** There is nothing here for this login: not a client's, switched off, or a server that does not know it yet. */
export const isAway = (e: unknown): boolean => { const { kind } = asApiError(e); return kind === 'missing' || kind === 'switched-off' || kind === 'refused' }
