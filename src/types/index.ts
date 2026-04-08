export type ContextItemType =
  | 'claude-md'
  | 'memory-md'
  | 'mcp-tool'
  | 'skill'
  | 'rule'
  | 'file-read'
  | 'conversation'

export type LoadType = 'static' | 'lazy'

export interface ContextItem {
  type: ContextItemType
  label: string
  tokens: number
  loadedAt: number
  loadType: LoadType
}

export type TimelineEventType =
  | 'session-start'
  | 'skill-match'
  | 'tool-use'
  | 'rule-trigger'
  | 'hook-intercept'
  | 'complete'

export interface TimelineEvent {
  step: number
  type: TimelineEventType
  label: string
  description: string
  contextImpact: ContextItem[]
}

export interface SkillConfig {
  name: string
  description: string
  bodyTokens: number
}

export interface RuleConfig {
  name: string
  paths: string[]
  tokens: number
}

export interface HookConfig {
  event: 'PreToolUse' | 'PostToolUse'
  matcher: string
}

export interface McpToolConfig {
  name: string
  tokens: number
}

export interface SimulationConfig {
  claudeMdTokens: number
  memoryMdTokens: number
  mcpTools: McpToolConfig[]
  skills: SkillConfig[]
  rules: RuleConfig[]
  hooks: HookConfig[]
  maxContextTokens: number
}

export interface Scenario {
  id: string
  name: string
  description: string
  prompt: string
  config: SimulationConfig
  expectedFilePaths: string[]
  expectedTools: string[]
}

export interface SimulationResult {
  events: TimelineEvent[]
  totalTokens: number
  contextItems: ContextItem[]
}
