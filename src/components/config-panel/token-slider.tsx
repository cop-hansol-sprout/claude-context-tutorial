interface TokenSliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}

export function TokenSlider({ label, value, min, max, step, onChange }: TokenSliderProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <label className="text-xs text-slate-400">{label}</label>
        <span className="text-xs text-slate-500">{value.toLocaleString()} tokens</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer accent-blue-500"
      />
    </div>
  )
}
