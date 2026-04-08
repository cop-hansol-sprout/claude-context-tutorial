import type { SimulationConfig } from '@/types'
import { PresetSelector } from './preset-selector'
import { PromptInput } from './prompt-input'
import { TokenSlider } from './token-slider'
import { SkillEditor } from './skill-editor'
import { RuleEditor } from './rule-editor'
import { HookEditor } from './hook-editor'
import { Play } from 'lucide-react'

interface ConfigPanelProps {
  config: SimulationConfig
  prompt: string
  expectedFilePaths: string[]
  expectedTools: string[]
  selectedPresetId: string | null
  hasResult: boolean
  onConfigChange: (config: SimulationConfig) => void
  onPromptChange: (prompt: string) => void
  onFilePathsChange: (paths: string[]) => void
  onToolsChange: (tools: string[]) => void
  onPresetSelect: (id: string) => void
  onExecute: () => void
}

export function ConfigPanel({
  config,
  prompt,
  expectedFilePaths,
  expectedTools,
  selectedPresetId,
  hasResult,
  onConfigChange,
  onPromptChange,
  onFilePathsChange,
  onToolsChange,
  onPresetSelect,
  onExecute,
}: ConfigPanelProps) {
  const updateConfig = (partial: Partial<SimulationConfig>) => {
    onConfigChange({ ...config, ...partial })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-slate-700">
        <h2 className="text-sm font-semibold text-slate-200">Input & Config</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        <PresetSelector
          selectedId={selectedPresetId}
          onSelect={onPresetSelect}
        />

        <PromptInput value={prompt} onChange={onPromptChange} />

        <div className="space-y-1">
          <label className="text-xs text-slate-400">예상 접근 파일 경로</label>
          <input
            value={expectedFilePaths.join(', ')}
            onChange={(e) =>
              onFilePathsChange(
                e.target.value ? e.target.value.split(',').map((s) => s.trim()) : [],
              )
            }
            placeholder="src/api/auth.ts, src/utils/jwt.ts"
            className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-slate-400">예상 도구 사용</label>
          <input
            value={expectedTools.join(', ')}
            onChange={(e) =>
              onToolsChange(
                e.target.value ? e.target.value.split(',').map((s) => s.trim()) : [],
              )
            }
            placeholder="Bash, Edit, Write"
            className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="border-t border-slate-700/50 pt-3 space-y-3">
          <TokenSlider
            label="CLAUDE.md"
            value={config.claudeMdTokens}
            min={500}
            max={80000}
            step={500}
            onChange={(v) => updateConfig({ claudeMdTokens: v })}
          />
          <TokenSlider
            label="MEMORY.md"
            value={config.memoryMdTokens}
            min={0}
            max={5000}
            step={100}
            onChange={(v) => updateConfig({ memoryMdTokens: v })}
          />
          <TokenSlider
            label="Max Context"
            value={config.maxContextTokens}
            min={100000}
            max={1000000}
            step={50000}
            onChange={(v) => updateConfig({ maxContextTokens: v })}
          />
        </div>

        <div className="border-t border-slate-700/50 pt-3">
          <SkillEditor
            skills={config.skills}
            onChange={(skills) => updateConfig({ skills })}
          />
        </div>

        <div className="border-t border-slate-700/50 pt-3">
          <RuleEditor
            rules={config.rules}
            onChange={(rules) => updateConfig({ rules })}
          />
        </div>

        <div className="border-t border-slate-700/50 pt-3">
          <HookEditor
            hooks={config.hooks}
            onChange={(hooks) => updateConfig({ hooks })}
          />
        </div>
      </div>

      <div className="px-4 py-3 border-t border-slate-700">
        <button
          onClick={onExecute}
          disabled={!prompt.trim()}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-medium py-2 rounded-lg transition-colors"
        >
          <Play className="w-4 h-4" />
          {hasResult ? '재실행' : '시뮬레이션 실행'}
        </button>
      </div>
    </div>
  )
}
