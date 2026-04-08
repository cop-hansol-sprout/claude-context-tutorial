import type { ContextItem, ContextItemType } from '@/types'
import { typeColors, typeLabels } from './context-item-bar'

interface ContextGridProps {
  items: ContextItem[]
  maxTokens: number
}

export function ContextGrid({ items, maxTokens }: ContextGridProps) {
  const grouped = items.reduce<Record<string, number>>((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + item.tokens
    return acc
  }, {})

  const types = Object.keys(grouped) as ContextItemType[]

  return (
    <div className="px-4 py-2">
      <div className="text-xs text-slate-400 mb-2">타입별 분포</div>
      <div className="flex gap-0.5 h-6 rounded overflow-hidden bg-slate-800">
        {types.map((type) => {
          const pct = (grouped[type] / maxTokens) * 100
          if (pct < 0.3) return null
          return (
            <div
              key={type}
              className={`${typeColors[type]} transition-all duration-700`}
              style={{ width: `${pct}%` }}
              title={`${typeLabels[type]}: ${grouped[type].toLocaleString()} tokens (${pct.toFixed(1)}%)`}
            />
          )
        })}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
        {types.map((type) => (
          <div key={type} className="flex items-center gap-1 text-[10px] text-slate-400">
            <div className={`w-2 h-2 rounded-full ${typeColors[type]}`} />
            <span>{typeLabels[type]}</span>
            <span className="text-slate-500">{((grouped[type] / maxTokens) * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
