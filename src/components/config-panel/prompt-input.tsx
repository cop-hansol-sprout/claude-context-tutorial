interface PromptInputProps {
  value: string
  onChange: (value: string) => void
}

export function PromptInput({ value, onChange }: PromptInputProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-400">프롬프트</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Claude에게 보낼 프롬프트를 입력하세요..."
        rows={3}
        className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
      />
    </div>
  )
}
