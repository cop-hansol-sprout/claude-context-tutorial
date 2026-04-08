import { describe, it, expect } from 'vitest'
import {
  calculateBaseContext,
  calculateTotalTokens,
  getContextLevel,
  isMcpDeferred,
} from '../context-calculator'
import type { SimulationConfig } from '@/types'

const baseConfig: SimulationConfig = {
  claudeMdTokens: 2000,
  memoryMdTokens: 1500,
  mcpTools: [{ name: 'Read', tokens: 200 }, { name: 'Edit', tokens: 200 }],
  skills: [{ name: 'test-skill', description: '테스트용 스킬입니다', bodyTokens: 3000 }],
  rules: [],
  hooks: [],
  maxContextTokens: 200000,
}

describe('calculateBaseContext', () => {
  it('CLAUDE.md를 전체 토큰으로 적재한다', () => {
    const items = calculateBaseContext(baseConfig)
    const claudeMd = items.find((i) => i.type === 'claude-md')
    expect(claudeMd).toBeDefined()
    expect(claudeMd!.tokens).toBe(2000)
    expect(claudeMd!.loadType).toBe('static')
    expect(claudeMd!.loadedAt).toBe(0)
  })

  it('MEMORY.md를 200줄 상한으로 적재한다', () => {
    const items = calculateBaseContext(baseConfig)
    const memoryMd = items.find((i) => i.type === 'memory-md')
    expect(memoryMd).toBeDefined()
    expect(memoryMd!.tokens).toBeLessThanOrEqual(200 * 15)
  })

  it('MEMORY.md가 200줄 이하면 원본 토큰 수를 사용한다', () => {
    const items = calculateBaseContext(baseConfig)
    const memoryMd = items.find((i) => i.type === 'memory-md')
    expect(memoryMd!.tokens).toBe(1500)
  })

  it('MCP 도구가 10% 미만이면 개별 적재한다', () => {
    const items = calculateBaseContext(baseConfig)
    const mcpItems = items.filter((i) => i.type === 'mcp-tool')
    expect(mcpItems).toHaveLength(2)
    expect(mcpItems[0].label).toContain('Read')
  })

  it('MCP 도구가 10% 초과하면 Tool Search 모드로 전환한다', () => {
    const heavyMcpConfig: SimulationConfig = {
      ...baseConfig,
      mcpTools: Array.from({ length: 50 }, (_, i) => ({
        name: `tool-${i}`,
        tokens: 500,
      })),
    }
    const items = calculateBaseContext(heavyMcpConfig)
    const mcpItems = items.filter((i) => i.type === 'mcp-tool')
    expect(mcpItems).toHaveLength(1)
    expect(mcpItems[0].label).toContain('Tool Search')
  })

  it('스킬 목록은 description 기반 소량 토큰만 적재한다', () => {
    const items = calculateBaseContext(baseConfig)
    const skillItem = items.find((i) => i.label.includes('스킬 목록'))
    expect(skillItem).toBeDefined()
    expect(skillItem!.tokens).toBeLessThan(baseConfig.skills[0].bodyTokens)
  })
})

describe('calculateTotalTokens', () => {
  it('모든 항목의 토큰을 합산한다', () => {
    const total = calculateTotalTokens([
      { type: 'claude-md', label: 'a', tokens: 100, loadedAt: 0, loadType: 'static' },
      { type: 'skill', label: 'b', tokens: 200, loadedAt: 1, loadType: 'lazy' },
    ])
    expect(total).toBe(300)
  })
})

describe('getContextLevel', () => {
  it('60% 미만이면 safe', () => {
    expect(getContextLevel(50000, 200000)).toBe('safe')
  })

  it('60~85%이면 warning', () => {
    expect(getContextLevel(140000, 200000)).toBe('warning')
  })

  it('85% 이상이면 danger', () => {
    expect(getContextLevel(180000, 200000)).toBe('danger')
  })
})

describe('isMcpDeferred', () => {
  it('MCP 토큰이 10% 이하면 false', () => {
    expect(isMcpDeferred(baseConfig)).toBe(false)
  })

  it('MCP 토큰이 10% 초과하면 true', () => {
    const config: SimulationConfig = {
      ...baseConfig,
      mcpTools: [{ name: 'heavy', tokens: 25000 }],
    }
    expect(isMcpDeferred(config)).toBe(true)
  })
})
