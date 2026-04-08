import { useCallback, useState } from 'react'
import { ThreePanel } from '@/components/layout/three-panel'
import { ConfigPanel } from '@/components/config-panel/config-panel'
import { TimelinePanel } from '@/components/timeline/timeline-panel'
import { VisualizerPanel } from '@/components/context-visualizer/visualizer-panel'
import { LivePanel } from '@/components/live/live-panel'
import { useSimulation } from '@/hooks/use-simulation'
import { useAnimation } from '@/hooks/use-animation'
import { Radio, Cpu } from 'lucide-react'
import { cn } from '@/lib/utils'

type Mode = 'simulation' | 'live'

export default function App() {
  const [mode, setMode] = useState<Mode>('simulation')

  const {
    state,
    setConfig,
    setPrompt,
    setExpectedFilePaths,
    setExpectedTools,
    loadPreset,
    execute,
    setCurrentStep,
    setIsPlaying,
    currentContextItems,
    currentTokens,
    contextLevel,
  } = useSimulation()

  const handlePlay = useCallback(() => {
    if (!state.result) {
      execute()
      setTimeout(() => {
        setCurrentStep(0)
        setIsPlaying(true)
      }, 50)
      return
    }
    if (state.currentStep < 0) {
      setCurrentStep(0)
    }
    setIsPlaying(true)
  }, [state.result, state.currentStep, execute, setCurrentStep, setIsPlaying])

  const handlePause = useCallback(() => {
    setIsPlaying(false)
  }, [setIsPlaying])

  const handleNext = useCallback(() => {
    if (!state.result) return
    const next = state.currentStep + 1
    if (next < state.result.events.length) {
      setCurrentStep(next)
    }
  }, [state.result, state.currentStep, setCurrentStep])

  const handleReset = useCallback(() => {
    setCurrentStep(-1)
    setIsPlaying(false)
  }, [setCurrentStep, setIsPlaying])

  const handleExecute = useCallback(() => {
    execute()
    setTimeout(() => {
      setCurrentStep(0)
      setIsPlaying(true)
    }, 50)
  }, [execute, setCurrentStep, setIsPlaying])

  useAnimation({
    totalSteps: state.result?.events.length ?? 0,
    currentStep: state.currentStep,
    isPlaying: state.isPlaying,
    intervalMs: 1200,
    onStep: setCurrentStep,
    onComplete: () => setIsPlaying(false),
  })

  // 모드 전환 탭
  const modeTab = (
    <div className="flex border-b border-slate-700">
      <button
        onClick={() => setMode('simulation')}
        className={cn(
          'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors',
          mode === 'simulation'
            ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-400/5'
            : 'text-slate-500 hover:text-slate-300',
        )}
      >
        <Cpu className="w-3.5 h-3.5" />
        시뮬레이션
      </button>
      <button
        onClick={() => setMode('live')}
        className={cn(
          'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors',
          mode === 'live'
            ? 'text-red-400 border-b-2 border-red-400 bg-red-400/5'
            : 'text-slate-500 hover:text-slate-300',
        )}
      >
        <Radio className="w-3.5 h-3.5" />
        라이브
      </button>
    </div>
  )

  if (mode === 'live') {
    return (
      <div className="flex flex-col h-screen">
        {modeTab}
        <div className="flex-1 overflow-hidden">
          <LivePanel />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen">
      {modeTab}
      <div className="flex-1 overflow-hidden">
        <ThreePanel
          left={
            <ConfigPanel
              config={state.config}
              prompt={state.prompt}
              expectedFilePaths={state.expectedFilePaths}
              expectedTools={state.expectedTools}
              selectedPresetId={state.selectedPresetId}
              hasResult={!!state.result}
              onConfigChange={setConfig}
              onPromptChange={setPrompt}
              onFilePathsChange={setExpectedFilePaths}
              onToolsChange={setExpectedTools}
              onPresetSelect={loadPreset}
              onExecute={handleExecute}
            />
          }
          center={
            <TimelinePanel
              events={state.result?.events ?? []}
              currentStep={state.currentStep}
              isPlaying={state.isPlaying}
              onPlay={handlePlay}
              onPause={handlePause}
              onNext={handleNext}
              onReset={handleReset}
            />
          }
          right={
            <VisualizerPanel
              contextItems={currentContextItems}
              currentTokens={currentTokens}
              maxTokens={state.config.maxContextTokens}
              level={contextLevel}
              currentStep={state.currentStep}
            />
          }
        />
      </div>
    </div>
  )
}
