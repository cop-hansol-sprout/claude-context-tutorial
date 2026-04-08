import { Plus, X } from 'lucide-react'
import type { HookConfig } from '@/types'

interface HookEditorProps {
  hooks: HookConfig[]
  onChange: (hooks: HookConfig[]) => void
}

export function HookEditor({ hooks, onChange }: HookEditorProps) {
  const addHook = () => {
    onChange([...hooks, { event: 'PreToolUse', matcher: '' }])
  }

  const removeHook = (index: number) => {
    onChange(hooks.filter((_, i) => i !== index))
  }

  const updateHook = (index: number, field: keyof HookConfig, value: string) => {
    const updated = hooks.map((h, i) =>
      i === index ? { ...h, [field]: value } : h,
    )
    onChange(updated as HookConfig[])
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-slate-400">훅</label>
        <button
          onClick={addHook}
          className="text-blue-400 hover:text-blue-300 p-0.5"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
      {hooks.map((hook, i) => (
        <div key={i} className="bg-slate-800/50 rounded p-2 space-y-1.5">
          <div className="flex items-center gap-1">
            <select
              value={hook.event}
              onChange={(e) => updateHook(i, 'event', e.target.value)}
              className="flex-1 bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="PreToolUse">PreToolUse</option>
              <option value="PostToolUse">PostToolUse</option>
            </select>
            <button onClick={() => removeHook(i)} className="text-slate-500 hover:text-red-400 p-0.5">
              <X className="w-3 h-3" />
            </button>
          </div>
          <input
            value={hook.matcher}
            onChange={(e) => updateHook(i, 'matcher', e.target.value)}
            placeholder="matcher 정규식 (예: Bash)"
            className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      ))}
    </div>
  )
}
