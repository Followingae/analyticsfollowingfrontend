/** The agents that write to creators. Each is named once, here. */
export const AGENT_WORDS = { campaign_manager: 'CampaignManager', open_call: 'The open call agent', scout: 'ScoutOutreach' } as const
export type AgentName = keyof typeof AGENT_WORDS
/** An agent as an author: an ink disc the size of a face with its glyph, and a dot while it answers this conversation. Paused: quiet, without the dot.
 *  It stands in the creator inbox and nowhere else: never in the Log and never in a thread. */
export interface AgentMarkProps {
  agent: AgentName
  size?: 20 | 24 | 32
  /** answering: the dot. paused: quiet. idle: neither. */
  state?: 'answering' | 'paused' | 'idle'
  /** Its name stands beside it in words, so it is not read twice. */
  beside?: boolean
}
