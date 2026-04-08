import { useState, useCallback } from 'react'
import { FileText, Shield, Loader2, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface BaseContextFile {
  name: string
  type: 'claude-md' | 'rule'
  path: string
  tokens: number
  exists: boolean
}

interface BaseContextConfigProps {
  files: BaseContextFile[]
  onFilesChange: (files: BaseContextFile[]) => void
}

const BACKEND_URL = 'http://localhost:3099'

export function BaseContextConfig({ files, onFilesChange }: BaseContextConfigProps) {
  const [claudeMdPath, setClaudeMdPath] = useState('')
  const [rulePaths, setRulePaths] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const addRulePath = () => setRulePaths((prev) => [...prev, ''])
  const removeRulePath = (i: number) => setRulePaths((prev) => prev.filter((_, idx) => idx !== i))
  const updateRulePath = (i: number, v: string) =>
    setRulePaths((prev) => prev.map((p, idx) => (idx === i ? v : p)))

  const estimate = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${BACKEND_URL}/api/estimate-files`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claudeMdPath: claudeMdPath || undefined,
          rulePaths: rulePaths.filter((p) => p.trim()),
        }),
      })
      const data = await res.json()
      onFilesChange(data.files)
    } catch {
      /* ignore */
    } finally {
      setLoading(false)
    }
  }, [claudeMdPath, rulePaths, onFilesChange])

  const totalTokens = files.reduce((s, f) => s + f.tokens, 0)

  return (
    <div className="px-4 py-3 border-b border-slate-700/50 space-y-2">
      <div className="text-xs text-slate-400">베이스 컨텍스트 설정</div>

      {/* CLAUDE.md */}
      <div className="flex items-center gap-1.5">
        <FileText className="w-3 h-3 text-violet-400 shrink-0" />
        <input
          value={claudeMdPath}
          onChange={(e) => setClaudeMdPath(e.target.value)}
          placeholder="CLAUDE.md 경로 (예: /home/user/project/CLAUDE.md)"
          className="flex-1 bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-[11px] text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-violet-500"
        />
      </div>

      {/* Rules */}
      {rulePaths.map((rp, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <Shield className="w-3 h-3 text-emerald-400 shrink-0" />
          <input
            value={rp}
            onChange={(e) => updateRulePath(i, e.target.value)}
            placeholder="규칙 파일 경로"
            className="flex-1 bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-[11px] text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <button onClick={() => removeRulePath(i)} className="text-slate-500 hover:text-red-400">
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}

      <div className="flex items-center gap-2">
        <button
          onClick={addRulePath}
          className="flex items-center gap-1 text-[10px] text-emerald-400 hover:text-emerald-300"
        >
          <Plus className="w-3 h-3" />
          규칙 추가
        </button>
        <div className="flex-1" />
        <button
          onClick={estimate}
          disabled={loading || (!claudeMdPath && rulePaths.filter((p) => p).length === 0)}
          className="flex items-center gap-1 px-2 py-1 text-[10px] bg-blue-600/20 text-blue-400 rounded hover:bg-blue-600/30 disabled:opacity-30"
        >
          {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
          적용
        </button>
      </div>

      {/* 결과 */}
      {files.length > 0 && (
        <div className="space-y-1 pt-1 border-t border-slate-700/30">
          {files.map((f, i) => (
            <div key={i} className="flex items-center justify-between text-[10px]">
              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className={cn(
                    'w-2 h-2 rounded-full shrink-0',
                    f.type === 'claude-md' ? 'bg-violet-500' : 'bg-emerald-500',
                  )}
                />
                <span className={cn('truncate', f.exists ? 'text-slate-300' : 'text-red-400')}>
                  {f.name}
                </span>
                {!f.exists && <span className="text-red-500 text-[9px]">(없음)</span>}
              </div>
              <span className="text-slate-500 shrink-0 ml-2">
                {f.tokens.toLocaleString()} tokens
              </span>
            </div>
          ))}
          <div className="text-[10px] text-slate-500 text-right pt-0.5">
            합계: {totalTokens.toLocaleString()} tokens
          </div>
        </div>
      )}
    </div>
  )
}
