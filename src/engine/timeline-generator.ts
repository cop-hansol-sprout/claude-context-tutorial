import type {
  SimulationConfig,
  TimelineEvent,
  ContextItem,
  SkillConfig,
  RuleConfig,
} from '@/types'
import { calculateBaseContext } from './context-calculator'

function matchesGlob(filePath: string, pattern: string): boolean {
  const regex = pattern
    .replace(/\./g, '\\.')
    .replace(/\*\*\//g, '(.+/)?')
    .replace(/\*/g, '[^/]*')
  return new RegExp(`^${regex}$`).test(filePath)
}

function findMatchingSkills(
  prompt: string,
  skills: SkillConfig[],
): SkillConfig[] {
  return skills.filter((skill) => {
    const keywords = skill.description.toLowerCase().split(/\s+/)
    const promptLower = prompt.toLowerCase()
    const matchCount = keywords.filter((kw) => kw.length > 1 && promptLower.includes(kw)).length
    return matchCount >= 2 || promptLower.includes(skill.name.toLowerCase())
  })
}

function findTriggeredRules(
  filePaths: string[],
  rules: RuleConfig[],
): { rule: RuleConfig; triggeredBy: string }[] {
  const results: { rule: RuleConfig; triggeredBy: string }[] = []
  for (const rule of rules) {
    for (const filePath of filePaths) {
      if (rule.paths.some((pattern) => matchesGlob(filePath, pattern))) {
        results.push({ rule, triggeredBy: filePath })
        break
      }
    }
  }
  return results
}

function findMatchingHooks(
  tools: string[],
  hooks: SimulationConfig['hooks'],
): { hook: SimulationConfig['hooks'][0]; tool: string }[] {
  const results: { hook: SimulationConfig['hooks'][0]; tool: string }[] = []
  for (const hook of hooks) {
    for (const tool of tools) {
      if (new RegExp(hook.matcher).test(tool)) {
        results.push({ hook, tool })
        break
      }
    }
  }
  return results
}

export function generateTimeline(
  prompt: string,
  config: SimulationConfig,
  expectedFilePaths: string[],
  expectedTools: string[],
): TimelineEvent[] {
  const events: TimelineEvent[] = []
  let step = 0

  // Step 0: Session start
  const baseContext = calculateBaseContext(config)
  events.push({
    step: step++,
    type: 'session-start',
    label: '세션 시작',
    description: 'CLAUDE.md, MEMORY.md, MCP 도구, 스킬 목록이 컨텍스트에 적재됩니다.',
    contextImpact: baseContext,
  })

  // Step 1: Skill matching
  const matchedSkills = findMatchingSkills(prompt, config.skills)
  for (const skill of matchedSkills) {
    const skillBody: ContextItem = {
      type: 'skill',
      label: `스킬 본문: ${skill.name}`,
      tokens: skill.bodyTokens,
      loadedAt: step,
      loadType: 'lazy',
    }
    events.push({
      step: step++,
      type: 'skill-match',
      label: `스킬 매칭: ${skill.name}`,
      description: `프롬프트가 "${skill.name}" 스킬의 설명과 매칭되어 전체 본문이 로드됩니다.`,
      contextImpact: [skillBody],
    })
  }

  // Step 2: Tool use + rule triggers
  for (const filePath of expectedFilePaths) {
    const fileRead: ContextItem = {
      type: 'file-read',
      label: `파일: ${filePath}`,
      tokens: 500,
      loadedAt: step,
      loadType: 'lazy',
    }

    const triggeredRules = findTriggeredRules([filePath], config.rules)
    const ruleItems: ContextItem[] = triggeredRules.map(({ rule }) => ({
      type: 'rule' as const,
      label: `규칙: ${rule.name}`,
      tokens: rule.tokens,
      loadedAt: step,
      loadType: 'lazy' as const,
    }))

    if (ruleItems.length > 0) {
      events.push({
        step: step++,
        type: 'tool-use',
        label: `Read: ${filePath}`,
        description: `파일을 읽습니다.`,
        contextImpact: [fileRead],
      })
      for (const ruleItem of ruleItems) {
        events.push({
          step: step++,
          type: 'rule-trigger',
          label: `규칙 적재: ${ruleItem.label.replace('규칙: ', '')}`,
          description: `파일 경로가 규칙의 glob 패턴과 매칭되어 규칙이 동적으로 적재됩니다.`,
          contextImpact: [ruleItem],
        })
      }
    } else {
      events.push({
        step: step++,
        type: 'tool-use',
        label: `Read: ${filePath}`,
        description: `파일을 읽습니다.`,
        contextImpact: [fileRead],
      })
    }
  }

  // Step 3: Hook intercepts
  const matchedHooks = findMatchingHooks(expectedTools, config.hooks)
  for (const { hook, tool } of matchedHooks) {
    events.push({
      step: step++,
      type: 'hook-intercept',
      label: `훅: ${hook.event}`,
      description: `"${tool}" 도구가 "${hook.matcher}" 패턴과 매칭되어 ${hook.event} 훅이 실행됩니다.`,
      contextImpact: [],
    })
  }

  // Final: Complete
  events.push({
    step: step++,
    type: 'complete',
    label: '완료',
    description: '모든 작업이 완료되었습니다.',
    contextImpact: [],
  })

  return events
}

export { matchesGlob, findMatchingSkills, findTriggeredRules, findMatchingHooks }
