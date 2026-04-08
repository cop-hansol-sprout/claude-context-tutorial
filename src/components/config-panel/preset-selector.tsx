import { presets } from '@/data/presets'

interface PresetSelectorProps {
  selectedId: string | null
  onSelect: (id: string) => void
}

export function PresetSelector({ selectedId, onSelect }: PresetSelectorProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-400">프리셋 시나리오</label>
      <select
        value={selectedId ?? ''}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <option value="">직접 설정</option>
        {presets.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      {selectedId && (
        <p className="text-[11px] text-slate-500 mt-1">
          {presets.find((p) => p.id === selectedId)?.description}
        </p>
      )}
    </div>
  )
}
