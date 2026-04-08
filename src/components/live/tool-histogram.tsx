import type { TimelineEvent } from '@/types'
import { cn } from '@/lib/utils'
import { Wrench, Zap, AlertTriangle, FileText, Shield } from 'lucide-react'
import type { BaseContextFile } from './base-context-config'

const toolColors: Record<string, string> = {
  Read: 'bg-violet-500',
  Edit: 'bg-blue-500',
  Write: 'bg-cyan-500',
  Bash: 'bg-amber-500',
  Glob: 'bg-emerald-500',
  Grep: 'bg-teal-500',
  Agent: 'bg-pink-500',
  Skill: 'bg-indigo-500',
}

function getToolColor(name: string): string {
  return toolColors[name] ?? 'bg-slate-500'
}

type Category = 'tool' | 'skill' | 'hook'

interface ItemStat {
  name: string
  category: Category
  count: number
  tokens: number
}

function categorize(toolName: string): Category {
  if (toolName === 'Skill') return 'skill'
  return 'tool'
}

interface ToolHistogramProps {
  events: TimelineEvent[]
  totalTokens: number
  baseFiles?: BaseContextFile[]
}

export function ToolHistogram({ events, totalTokens, baseFiles = [] }: ToolHistogramProps) {
  const statsMap = new Map<string, ItemStat>()
  let preHookCount = 0
  let postHookCount = 0

  for (const event of events) {
    const toolName = event.label.split(':')[0].trim()
    if (!toolName) continue

    // Pre/Post 구분
    if (event.description.startsWith('PreToolUse')) preHookCount++
    if (event.description.startsWith('PostToolUse')) postHookCount++

    const category = categorize(toolName)
    const existing = statsMap.get(toolName) ?? { name: toolName, category, count: 0, tokens: 0 }
    existing.count++
    existing.tokens += event.contextImpact.reduce((s, c) => s + c.tokens, 0)
    statsMap.set(toolName, existing)
  }

  const allStats = Array.from(statsMap.values())
  const tools = allStats.filter((s) => s.category === 'tool').sort((a, b) => b.count - a.count)
  const skills = allStats.filter((s) => s.category === 'skill').sort((a, b) => b.count - a.count)

  const claudeMdFiles = baseFiles.filter((f) => f.type === 'claude-md' && f.exists)
  const ruleFiles = baseFiles.filter((f) => f.type === 'rule' && f.exists)
  const baseTokens = baseFiles.reduce((s, f) => s + f.tokens, 0)

  if (allStats.length === 0 && baseFiles.length === 0) return null

  const maxCount = Math.max(...allStats.map((s) => s.count), 1)

  return (
    <div className="px-4 py-3 space-y-4">
      {/* 카테고리 요약 카드 */}
      <div className="grid grid-cols-3 gap-1.5">
        <div className="bg-slate-800 rounded p-2 text-center">
          <Wrench className="w-3.5 h-3.5 text-amber-400 mx-auto mb-1" />
          <div className="text-sm font-semibold text-slate-200">{tools.reduce((s, t) => s + t.count, 0)}</div>
          <div className="text-[9px] text-slate-500">도구 호출</div>
        </div>
        <div className="bg-slate-800 rounded p-2 text-center">
          <Zap className="w-3.5 h-3.5 text-indigo-400 mx-auto mb-1" />
          <div className="text-sm font-semibold text-slate-200">{skills.reduce((s, t) => s + t.count, 0)}</div>
          <div className="text-[9px] text-slate-500">스킬 호출</div>
        </div>
        <div className="bg-slate-800 rounded p-2 text-center">
          <AlertTriangle className="w-3.5 h-3.5 text-red-400 mx-auto mb-1" />
          <div className="text-sm font-semibold text-slate-200">{preHookCount + postHookCount}</div>
          <div className="text-[9px] text-slate-500">훅 실행</div>
        </div>
      </div>

      {/* 훅 Pre/Post 분포 */}
      {(preHookCount + postHookCount) > 0 && (
        <div>
          <div className="text-[10px] text-slate-500 mb-1">훅 이벤트 분포</div>
          <div className="flex h-3 rounded overflow-hidden bg-slate-800">
            <div
              className="bg-yellow-500 h-full transition-all duration-500"
              style={{ width: `${(preHookCount / (preHookCount + postHookCount)) * 100}%` }}
              title={`PreToolUse: ${preHookCount}`}
            />
            <div
              className="bg-orange-500 h-full transition-all duration-500"
              style={{ width: `${(postHookCount / (preHookCount + postHookCount)) * 100}%` }}
              title={`PostToolUse: ${postHookCount}`}
            />
          </div>
          <div className="flex gap-3 mt-1">
            <div className="flex items-center gap-1 text-[10px] text-slate-500">
              <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
              <span>Pre {preHookCount}</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-slate-500">
              <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              <span>Post {postHookCount}</span>
            </div>
          </div>
        </div>
      )}

      {/* 베이스 컨텍스트 (CLAUDE.md + Rules) */}
      {baseFiles.length > 0 && baseTokens > 0 && (
        <div>
          <div className="text-xs text-slate-400 mb-2">베이스 컨텍스트</div>
          <div className="space-y-1.5">
            {claudeMdFiles.map((f) => (
              <div key={f.path} className="flex items-center gap-2">
                <FileText className="w-3 h-3 text-violet-400 shrink-0" />
                <span className="text-[11px] text-slate-300 truncate flex-1">{f.name}</span>
                <span className="text-[10px] text-slate-500 shrink-0">{f.tokens.toLocaleString()}</span>
              </div>
            ))}
            {ruleFiles.map((f) => (
              <div key={f.path} className="flex items-center gap-2">
                <Shield className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="text-[11px] text-slate-300 truncate flex-1">{f.name}</span>
                <span className="text-[10px] text-slate-500 shrink-0">{f.tokens.toLocaleString()}</span>
              </div>
            ))}
          </div>
          {/* 베이스 vs 동적 비율 */}
          <div className="mt-2">
            <div className="text-[10px] text-slate-500 mb-1">고정 vs 동적</div>
            <div className="flex h-3 rounded overflow-hidden bg-slate-800">
              <div
                className="bg-violet-500/70 h-full transition-all duration-500"
                style={{ width: `${(baseTokens / totalTokens) * 100}%` }}
                title={`고정: ${baseTokens.toLocaleString()} tokens`}
              />
              <div
                className="bg-amber-500/70 h-full transition-all duration-500"
                style={{ width: `${((totalTokens - baseTokens) / totalTokens) * 100}%` }}
                title={`동적: ${(totalTokens - baseTokens).toLocaleString()} tokens`}
              />
            </div>
            <div className="flex gap-3 mt-1">
              <div className="flex items-center gap-1 text-[10px] text-slate-500">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                <span>고정 {baseTokens.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-slate-500">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>동적 {(totalTokens - baseTokens).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 도구별 바 차트 */}
      {tools.length > 0 && (
        <div>
          <div className="text-xs text-slate-400 mb-2">도구별 사용</div>
          <div className="space-y-1.5">
            {tools.map((stat) => (
              <div key={stat.name} className="flex items-center gap-2">
                <span className="text-[11px] text-slate-300 w-12 text-right shrink-0 font-mono">
                  {stat.name}
                </span>
                <div className="flex-1 flex items-center gap-1.5">
                  <div className="flex-1 h-4 bg-slate-800 rounded overflow-hidden">
                    <div
                      className={cn('h-full rounded transition-all duration-500', getToolColor(stat.name))}
                      style={{ width: `${(stat.count / maxCount) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 w-6 text-right shrink-0">
                    {stat.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 스킬 호출 목록 */}
      {skills.length > 0 && (
        <div>
          <div className="text-xs text-slate-400 mb-2">스킬 호출</div>
          <div className="space-y-1.5">
            {skills.map((stat) => (
              <div key={stat.name} className="flex items-center gap-2">
                <span className="text-[11px] text-slate-300 w-12 text-right shrink-0 font-mono">
                  {stat.name}
                </span>
                <div className="flex-1 flex items-center gap-1.5">
                  <div className="flex-1 h-4 bg-slate-800 rounded overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded transition-all duration-500"
                      style={{ width: `${(stat.count / maxCount) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 w-6 text-right shrink-0">
                    {stat.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 토큰 비중 */}
      {totalTokens > 0 && (
        <div>
          <div className="text-[10px] text-slate-500 mb-1">추정 토큰 비중</div>
          <div className="flex h-3 rounded overflow-hidden bg-slate-800">
            {allStats
              .filter((s) => s.tokens > 0)
              .sort((a, b) => b.tokens - a.tokens)
              .map((stat) => {
                const pct = (stat.tokens / totalTokens) * 100
                if (pct < 0.5) return null
                return (
                  <div
                    key={stat.name}
                    className={cn('h-full transition-all duration-500', getToolColor(stat.name))}
                    style={{ width: `${pct}%` }}
                    title={`${stat.name}: ${stat.tokens.toLocaleString()} tokens (${pct.toFixed(1)}%)`}
                  />
                )
              })}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
            {allStats
              .filter((s) => s.tokens > 0)
              .sort((a, b) => b.tokens - a.tokens)
              .map((stat) => (
                <div key={stat.name} className="flex items-center gap-1 text-[10px] text-slate-500">
                  <div className={cn('w-1.5 h-1.5 rounded-full', getToolColor(stat.name))} />
                  <span>{stat.name}</span>
                  <span>{stat.tokens.toLocaleString()}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
