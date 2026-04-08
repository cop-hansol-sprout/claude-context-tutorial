import type { ContextItem } from '@/types'
import { ContextGauge } from './context-gauge'
import { ContextGrid } from './context-grid'
import { ContextItemBar } from './context-item-bar'

interface VisualizerPanelProps {
  contextItems: ContextItem[]
  currentTokens: number
  maxTokens: number
  level: 'safe' | 'warning' | 'danger'
  currentStep: number
}

export function VisualizerPanel({
  contextItems,
  currentTokens,
  maxTokens,
  level,
  currentStep,
}: VisualizerPanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-slate-700">
        <h2 className="text-sm font-semibold text-slate-200">Context Window</h2>
      </div>

      <ContextGauge
        currentTokens={currentTokens}
        maxTokens={maxTokens}
        level={level}
      />

      <div className="border-t border-slate-700/50">
        <ContextGrid items={contextItems} maxTokens={maxTokens} />
      </div>

      <div className="border-t border-slate-700/50 flex-1 overflow-y-auto">
        <div className="px-4 py-2 text-xs text-slate-400">적재 항목</div>
        {contextItems.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-slate-600">
            시뮬레이션을 실행하세요
          </div>
        ) : (
          contextItems.map((item, i) => (
            <ContextItemBar
              key={`${item.type}-${item.label}-${i}`}
              item={item}
              maxTokens={maxTokens}
              isNew={item.loadedAt === currentStep}
            />
          ))
        )}
      </div>
    </div>
  )
}
