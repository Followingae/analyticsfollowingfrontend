import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { AgentName } from '@/platform/messaging/inbox/agent-mark'

/** Who answers a creator now, as the server sends it. label is the sentence of the pill: "Agent answering", "You're answering", "Handed to you". */
export interface AgentNow { who: AgentName; state: 'answering' | 'person' | 'handed' | 'paused' | 'off'; label: string; since: string | null; why: string }
/** Who answers this conversation: the agent, a person, or a person it was handed to, with why in its tooltip. Its menu hands it back, or takes it
 *  over, where the server grants it. Both ask nothing. No agent: not drawn. */
export interface AgentStatusProps {
  agent: AgentNow | null
  /** The person who answers. */
  held?: EntityRef | null
  row?: Allowed | null
  onVerb?: (verb: 'handBack' | 'takeOver') => void
  press?: Press | null
}
