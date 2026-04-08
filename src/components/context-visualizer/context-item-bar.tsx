import { cn } from '@/lib/utils'
import type { ContextItem } from '@/types'

const typeColors: Record<string, string> = {
  'claude-md': 'bg-claude-md',
  'memory-md': 'bg-memory-md',
  'mcp-tool': 'bg-mcp-tool',
  'skill': 'bg-skill',
  'rule': 'bg-rule',
  'file-read': 'bg-file-read',
  'conversation': 'bg-conversation',
}

const typeLabels: Record<string, string> = {
  'claude-md': 'CLAUDE.md',
  'memory-md': 'MEMORY.md',
  'mcp-tool': 'MCP',
  'skill': '스킬',
  'rule': '규칙',
  'file-read': '파일',
  'conversation': '대화',
}

interface ContextItemBarProps {
  item: ContextItem
  maxTokens: number
  isNew?: boolean
}

export function ContextItemBar({ item, maxTokens, isNew }: ContextItemBarProps) {
  const percentage = (item.tokens / maxTokens) * 100

  return (
    <div
      className={cn(
        'px-4 py-1.5 transition-all duration-500',
        isNew && 'animate-pulse',
      )}
    >
      <div className="flex items-center justify-between text-[11px] mb-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className={cn('w-2 h-2 rounded-full shrink-0', typeColors[item.type])} />
          <span className="text-slate-300 truncate">{item.label}</span>
          {item.loadType === 'lazy' && (
            <span className="text-[9px] text-amber-400 bg-amber-400/10 px-1 rounded shrink-0">
              동적
            </span>
          )}
        </div>
        <span className="text-slate-500 shrink-0 ml-2">
          {item.tokens.toLocaleString()}
        </span>
      </div>
      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-700', typeColors[item.type])}
          style={{ width: `${Math.max(percentage, 0.5)}%` }}
        />
      </div>
    </div>
  )
}

export { typeColors, typeLabels }
