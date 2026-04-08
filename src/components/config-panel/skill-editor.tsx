import { Plus, X } from 'lucide-react'
import type { SkillConfig } from '@/types'

interface SkillEditorProps {
  skills: SkillConfig[]
  onChange: (skills: SkillConfig[]) => void
}

export function SkillEditor({ skills, onChange }: SkillEditorProps) {
  const addSkill = () => {
    onChange([...skills, { name: '', description: '', bodyTokens: 2000 }])
  }

  const removeSkill = (index: number) => {
    onChange(skills.filter((_, i) => i !== index))
  }

  const updateSkill = (index: number, field: keyof SkillConfig, value: string | number) => {
    const updated = skills.map((s, i) =>
      i === index ? { ...s, [field]: value } : s,
    )
    onChange(updated)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-slate-400">스킬</label>
        <button
          onClick={addSkill}
          className="text-blue-400 hover:text-blue-300 p-0.5"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
      {skills.map((skill, i) => (
        <div key={i} className="bg-slate-800/50 rounded p-2 space-y-1.5">
          <div className="flex items-center gap-1">
            <input
              value={skill.name}
              onChange={(e) => updateSkill(i, 'name', e.target.value)}
              placeholder="스킬명"
              className="flex-1 bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button onClick={() => removeSkill(i)} className="text-slate-500 hover:text-red-400 p-0.5">
              <X className="w-3 h-3" />
            </button>
          </div>
          <input
            value={skill.description}
            onChange={(e) => updateSkill(i, 'description', e.target.value)}
            placeholder="설명 (매칭 키워드)"
            className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <span>본문:</span>
            <input
              type="number"
              value={skill.bodyTokens}
              onChange={(e) => updateSkill(i, 'bodyTokens', Number(e.target.value))}
              className="w-20 bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-xs text-slate-300 focus:outline-none"
            />
            <span>tokens</span>
          </div>
        </div>
      ))}
    </div>
  )
}
