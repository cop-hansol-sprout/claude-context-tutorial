import { useCallback } from 'react'
import { ThreePanel } from '@/components/layout/three-panel'
import { ConfigPanel } from '@/components/config-panel/config-panel'
import { TimelinePanel } from '@/components/timeline/timeline-panel'
import { VisualizerPanel } from '@/components/context-visualizer/visualizer-panel'
import { useSimulation } from '@/hooks/use-simulation'
import { useAnimation } from '@/hooks/use-animation'

export default function App() {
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

  return (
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
  )
}
