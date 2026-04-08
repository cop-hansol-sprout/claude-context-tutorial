import type { ContextItem, SimulationConfig } from '@/types'

const MEMORY_MD_LINE_TOKENS = 15
const MEMORY_MD_MAX_LINES = 200
const MCP_DEFERRED_THRESHOLD = 0.1

export function calculateBaseContext(config: SimulationConfig): ContextItem[] {
  const items: ContextItem[] = []

  items.push({
    type: 'claude-md',
    label: 'CLAUDE.md',
    tokens: config.claudeMdTokens,
    loadedAt: 0,
    loadType: 'static',
  })

  const memoryTokens = Math.min(
    config.memoryMdTokens,
    MEMORY_MD_MAX_LINES * MEMORY_MD_LINE_TOKENS,
  )
  items.push({
    type: 'memory-md',
    label: 'MEMORY.md (200줄)',
    tokens: memoryTokens,
    loadedAt: 0,
    loadType: 'static',
  })

  const totalMcpTokens = config.mcpTools.reduce((sum, t) => sum + t.tokens, 0)
  const isDeferred = totalMcpTokens > config.maxContextTokens * MCP_DEFERRED_THRESHOLD

  if (isDeferred) {
    items.push({
      type: 'mcp-tool',
      label: `MCP Tools (Tool Search 모드 - ${config.mcpTools.length}개 지연)`,
      tokens: Math.round(totalMcpTokens * 0.05),
      loadedAt: 0,
      loadType: 'static',
    })
  } else {
    for (const tool of config.mcpTools) {
      items.push({
        type: 'mcp-tool',
        label: `MCP: ${tool.name}`,
        tokens: tool.tokens,
        loadedAt: 0,
        loadType: 'static',
      })
    }
  }

  for (const skill of config.skills) {
    items.push({
      type: 'skill',
      label: `스킬 목록: ${skill.name}`,
      tokens: Math.round(skill.description.length * 1.3),
      loadedAt: 0,
      loadType: 'static',
    })
  }

  return items
}

export function calculateTotalTokens(items: ContextItem[]): number {
  return items.reduce((sum, item) => sum + item.tokens, 0)
}

export function getContextLevel(
  totalTokens: number,
  maxTokens: number,
): 'safe' | 'warning' | 'danger' {
  const ratio = totalTokens / maxTokens
  if (ratio < 0.6) return 'safe'
  if (ratio < 0.85) return 'warning'
  return 'danger'
}

export function isMcpDeferred(config: SimulationConfig): boolean {
  const totalMcpTokens = config.mcpTools.reduce((sum, t) => sum + t.tokens, 0)
  return totalMcpTokens > config.maxContextTokens * MCP_DEFERRED_THRESHOLD
}
