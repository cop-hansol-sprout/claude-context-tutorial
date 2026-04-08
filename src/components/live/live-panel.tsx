import { Radio, Wifi, WifiOff, Trash2, MonitorX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLiveEvents } from '@/hooks/use-live-events'
import { TimelineEventCard } from '@/components/timeline/timeline-event'
import { ContextGauge } from '@/components/context-visualizer/context-gauge'
import { ToolHistogram } from './tool-histogram'
import { BaseContextConfig, type BaseContextFile } from './base-context-config'
import { getContextLevel } from '@/engine/context-calculator'
import { useEffect, useRef, useState, useMemo } from 'react'

const MAX_CONTEXT = 200000
const IS_REMOTE = typeof window !== 'undefined' && !window.location.hostname.match(/^(localhost|127\.0\.0\.1)$/)

export function LivePanel() {
  const {
    events,
    isConnected,
    totalTokens,
    sessionIds,
    selectedSessionId,
    setSelectedSessionId,
    connect,
    disconnect,
    clear,
  } = useLiveEvents()

  const [baseFiles, setBaseFiles] = useState<BaseContextFile[]>([])

  const scrollRef = useRef<HTMLDivElement>(null)

  const baseTokens = useMemo(() => baseFiles.reduce((s, f) => s + f.tokens, 0), [baseFiles])
  const grandTotal = totalTokens + baseTokens
  const level = getContextLevel(grandTotal, MAX_CONTEXT)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [events.length])

  if (IS_REMOTE) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center px-8 max-w-md">
          <MonitorX className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-300 mb-2">로컬 전용 기능입니다</h2>
          <p className="text-sm text-slate-500 leading-relaxed mb-4">
            라이브 모드는 로컬에서 실행 중인 백엔드 서버와 Claude Code 훅에 의존합니다.
            GitHub Pages에서는 시뮬레이션 모드만 사용할 수 있습니다.
          </p>
          <div className="bg-slate-800 rounded-lg p-4 text-left">
            <div className="text-xs text-slate-400 mb-2">로컬에서 실행하려면:</div>
            <pre className="text-xs text-slate-300 font-mono leading-relaxed">
{`git clone <repo-url>
cd claude-context-tutorial
npm install
npm run dev          # 프론트엔드
npm run dev:server   # 백엔드`}
            </pre>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full">
      {/* 좌측: 타임라인 */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-slate-700">
        {/* 헤더 */}
        <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className={cn('w-4 h-4', isConnected ? 'text-red-400 animate-pulse' : 'text-slate-500')} />
            <h2 className="text-sm font-semibold text-slate-200">Live Session</h2>
          </div>
          <div className="flex items-center gap-1">
            {!isConnected ? (
              <button
                onClick={connect}
                className="flex items-center gap-1 px-2 py-1 text-xs bg-green-600/20 text-green-400 rounded hover:bg-green-600/30"
              >
                <Wifi className="w-3 h-3" />
                연결
              </button>
            ) : (
              <button
                onClick={disconnect}
                className="flex items-center gap-1 px-2 py-1 text-xs bg-red-600/20 text-red-400 rounded hover:bg-red-600/30"
              >
                <WifiOff className="w-3 h-3" />
                해제
              </button>
            )}
            <button
              onClick={clear}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-slate-700 text-slate-400 rounded hover:bg-slate-600"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* 세션 필터 */}
        {sessionIds.length > 0 && (
          <div className="px-4 py-2 border-b border-slate-700/50 flex items-center gap-2">
            <span className="text-[10px] text-slate-500 shrink-0">세션:</span>
            <select
              value={selectedSessionId ?? ''}
              onChange={(e) => setSelectedSessionId(e.target.value || null)}
              className="flex-1 bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-[11px] text-slate-300 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">전체 ({sessionIds.length}개 세션)</option>
              {sessionIds.map((id) => (
                <option key={id} value={id}>
                  {id.slice(0, 8)}...
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 통계 */}
        <div className="px-4 py-2 border-b border-slate-700/50 flex gap-4 text-[11px] text-slate-400">
          <span>이벤트: {events.length}</span>
          <span>추정 토큰: {grandTotal.toLocaleString()}</span>
          <span className={cn(isConnected ? 'text-green-400' : 'text-slate-600')}>
            {isConnected ? '수신 중...' : '연결 안 됨'}
          </span>
        </div>

        {/* 타임라인 */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto py-2">
          {events.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-sm text-slate-600 gap-2">
              <Radio className="w-8 h-8" />
              <p>연결 후 Claude Code를 사용하면</p>
              <p>이벤트가 실시간으로 표시됩니다</p>
            </div>
          ) : (
            events.map((event, i) => (
              <TimelineEventCard
                key={i}
                event={event}
                isActive={true}
                isCurrent={i === events.length - 1}
              />
            ))
          )}
        </div>
      </div>

      {/* 우측: 게이지 + 설정 + 히스토그램 */}
      <div className="w-80 shrink-0 flex flex-col bg-slate-900/50 overflow-y-auto">
        <div className="px-4 py-3 border-b border-slate-700">
          <h3 className="text-xs font-semibold text-slate-300">Context & Usage</h3>
        </div>

        <ContextGauge currentTokens={grandTotal} maxTokens={MAX_CONTEXT} level={level} />

        <BaseContextConfig files={baseFiles} onFilesChange={setBaseFiles} />

        <ToolHistogram events={events} totalTokens={grandTotal} baseFiles={baseFiles} />
      </div>
    </div>
  )
}
