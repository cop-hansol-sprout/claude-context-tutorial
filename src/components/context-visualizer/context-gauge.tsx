import { cn } from '@/lib/utils'

interface ContextGaugeProps {
  currentTokens: number
  maxTokens: number
  level: 'safe' | 'warning' | 'danger'
}

export function ContextGauge({ currentTokens, maxTokens, level }: ContextGaugeProps) {
  const percentage = Math.min((currentTokens / maxTokens) * 100, 100)

  return (
    <div className="px-4 py-3">
      <div className="flex justify-between text-xs text-slate-400 mb-1">
        <span>{currentTokens.toLocaleString()} tokens</span>
        <span>{percentage.toFixed(1)}%</span>
      </div>
      <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-700 ease-out',
            level === 'safe' && 'bg-safe',
            level === 'warning' && 'bg-warning',
            level === 'danger' && 'bg-danger',
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-slate-500 mt-1">
        <span>0</span>
        <span className="text-warning">60%</span>
        <span className="text-danger">85%</span>
        <span>{maxTokens.toLocaleString()}</span>
      </div>
    </div>
  )
}
