import { describe, it, expect } from 'vitest'
import {
  generateTimeline,
  matchesGlob,
  findMatchingSkills,
  findTriggeredRules,
  findMatchingHooks,
} from '../timeline-generator'
import type { SimulationConfig } from '@/types'

describe('matchesGlob', () => {
  it('단일 와일드카드 매칭', () => {
    expect(matchesGlob('src/auth.ts', 'src/*.ts')).toBe(true)
    expect(matchesGlob('src/deep/auth.ts', 'src/*.ts')).toBe(false)
  })

  it('더블 와일드카드 매칭', () => {
    expect(matchesGlob('src/api/auth.ts', 'src/**/*.ts')).toBe(true)
    expect(matchesGlob('src/deep/nested/auth.ts', 'src/**/*.ts')).toBe(true)
  })

  it('매칭 안 되는 경우', () => {
    expect(matchesGlob('test/auth.ts', 'src/**/*.ts')).toBe(false)
  })
})

describe('findMatchingSkills', () => {
  const skills = [
    { name: 'auth-expert', description: '인증 버그 수정 가이드', bodyTokens: 3000 },
    { name: 'db-helper', description: '데이터베이스 스키마 설계', bodyTokens: 2000 },
  ]

  it('프롬프트와 스킬 description이 매칭되면 반환', () => {
    const result = findMatchingSkills('인증 버그를 수정해줘', skills)
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('auth-expert')
  })

  it('스킬 이름이 직접 언급되면 매칭', () => {
    const result = findMatchingSkills('db-helper 사용해서 스키마 만들어줘', skills)
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('db-helper')
  })

  it('매칭되는 스킬이 없으면 빈 배열', () => {
    const result = findMatchingSkills('테스트를 실행해줘', skills)
    expect(result).toHaveLength(0)
  })
})

describe('findTriggeredRules', () => {
  const rules = [
    { name: 'api-rules', paths: ['src/api/**/*.ts'], tokens: 500 },
    { name: 'test-rules', paths: ['test/**/*.ts'], tokens: 300 },
  ]

  it('파일 경로가 규칙의 glob에 매칭되면 반환', () => {
    const result = findTriggeredRules(['src/api/auth.ts'], rules)
    expect(result).toHaveLength(1)
    expect(result[0].rule.name).toBe('api-rules')
  })

  it('매칭되는 규칙이 없으면 빈 배열', () => {
    const result = findTriggeredRules(['docs/readme.md'], rules)
    expect(result).toHaveLength(0)
  })
})

describe('findMatchingHooks', () => {
  const hooks: SimulationConfig['hooks'] = [
    { event: 'PreToolUse', matcher: 'Bash' },
    { event: 'PostToolUse', matcher: 'Edit|Write' },
  ]

  it('도구 이름이 matcher 정규식에 매칭되면 반환', () => {
    const result = findMatchingHooks(['Bash'], hooks)
    expect(result).toHaveLength(1)
    expect(result[0].hook.event).toBe('PreToolUse')
  })

  it('여러 도구가 여러 훅에 매칭될 수 있다', () => {
    const result = findMatchingHooks(['Bash', 'Edit'], hooks)
    expect(result).toHaveLength(2)
  })
})

describe('generateTimeline', () => {
  const config: SimulationConfig = {
    claudeMdTokens: 2000,
    memoryMdTokens: 1500,
    mcpTools: [{ name: 'Read', tokens: 200 }],
    skills: [{ name: 'auth-expert', description: '인증 버그 수정 가이드', bodyTokens: 3000 }],
    rules: [{ name: 'api-rules', paths: ['src/**/*.ts'], tokens: 500 }],
    hooks: [{ event: 'PreToolUse', matcher: 'Bash' }],
    maxContextTokens: 200000,
  }

  it('첫 이벤트는 항상 session-start', () => {
    const events = generateTimeline('테스트', config, [], [])
    expect(events[0].type).toBe('session-start')
  })

  it('마지막 이벤트는 항상 complete', () => {
    const events = generateTimeline('테스트', config, [], [])
    expect(events[events.length - 1].type).toBe('complete')
  })

  it('스킬 매칭 시 skill-match 이벤트 생성', () => {
    const events = generateTimeline('인증 버그 수정해줘', config, [], [])
    const skillEvent = events.find((e) => e.type === 'skill-match')
    expect(skillEvent).toBeDefined()
    expect(skillEvent!.contextImpact[0].tokens).toBe(3000)
  })

  it('파일 경로 접근 시 rule-trigger 이벤트 생성', () => {
    const events = generateTimeline('수정해줘', config, ['src/api/auth.ts'], [])
    const ruleEvent = events.find((e) => e.type === 'rule-trigger')
    expect(ruleEvent).toBeDefined()
  })

  it('훅 매칭 시 hook-intercept 이벤트 생성', () => {
    const events = generateTimeline('테스트 실행', config, [], ['Bash'])
    const hookEvent = events.find((e) => e.type === 'hook-intercept')
    expect(hookEvent).toBeDefined()
    expect(hookEvent!.label).toContain('PreToolUse')
  })

  it('전체 시나리오: session → skill → read → rule → hook → complete', () => {
    const events = generateTimeline(
      '인증 버그를 수정하고 테스트를 실행해줘',
      config,
      ['src/api/auth.ts'],
      ['Bash'],
    )
    const types = events.map((e) => e.type)
    expect(types[0]).toBe('session-start')
    expect(types).toContain('skill-match')
    expect(types).toContain('tool-use')
    expect(types).toContain('rule-trigger')
    expect(types).toContain('hook-intercept')
    expect(types[types.length - 1]).toBe('complete')
  })
})
