import { Plus, X } from 'lucide-react'
import type { RuleConfig } from '@/types'

interface RuleEditorProps {
  rules: RuleConfig[]
  onChange: (rules: RuleConfig[]) => void
}

export function RuleEditor({ rules, onChange }: RuleEditorProps) {
  const addRule = () => {
    onChange([...rules, { name: '', paths: [''], tokens: 500 }])
  }

  const removeRule = (index: number) => {
    onChange(rules.filter((_, i) => i !== index))
  }

  const updateRule = (index: number, field: keyof RuleConfig, value: string | string[] | number) => {
    const updated = rules.map((r, i) =>
      i === index ? { ...r, [field]: value } : r,
    )
    onChange(updated)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-slate-400">조건부 규칙</label>
        <button
          onClick={addRule}
          className="text-blue-400 hover:text-blue-300 p-0.5"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
      {rules.map((rule, i) => (
        <div key={i} className="bg-slate-800/50 rounded p-2 space-y-1.5">
          <div className="flex items-center gap-1">
            <input
              value={rule.name}
              onChange={(e) => updateRule(i, 'name', e.target.value)}
              placeholder="규칙명"
              className="flex-1 bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button onClick={() => removeRule(i)} className="text-slate-500 hover:text-red-400 p-0.5">
              <X className="w-3 h-3" />
            </button>
          </div>
          <input
            value={rule.paths.join(', ')}
            onChange={(e) =>
              updateRule(i, 'paths', e.target.value.split(',').map((s) => s.trim()))
            }
            placeholder="glob 패턴 (예: src/**/*.ts)"
            className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <span>크기:</span>
            <input
              type="number"
              value={rule.tokens}
              onChange={(e) => updateRule(i, 'tokens', Number(e.target.value))}
              className="w-20 bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-xs text-slate-300 focus:outline-none"
            />
            <span>tokens</span>
          </div>
        </div>
      ))}
    </div>
  )
}
