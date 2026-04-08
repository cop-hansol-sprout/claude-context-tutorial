import { useState, useCallback, useMemo } from 'react'
import type { SimulationConfig, SimulationResult, TimelineEvent, ContextItem } from '@/types'
import { runSimulation } from '@/engine/simulation-engine'
import { calculateTotalTokens, getContextLevel } from '@/engine/context-calculator'
import { presets } from '@/data/presets'

export interface SimulationState {
  config: SimulationConfig
  prompt: string
  expectedFilePaths: string[]
  expectedTools: string[]
  result: SimulationResult | null
  currentStep: number
  isPlaying: boolean
  selectedPresetId: string | null
}

const defaultConfig: SimulationConfig = {
  claudeMdTokens: 3000,
  memoryMdTokens: 1500,
  mcpTools: [
    { name: 'Read', tokens: 150 },
    { name: 'Edit', tokens: 200 },
    { name: 'Bash', tokens: 180 },
  ],
  skills: [],
  rules: [],
  hooks: [],
  maxContextTokens: 200000,
}

export function useSimulation() {
  const [state, setState] = useState<SimulationState>({
    config: defaultConfig,
    prompt: '',
    expectedFilePaths: [],
    expectedTools: [],
    result: null,
    currentStep: -1,
    isPlaying: false,
    selectedPresetId: null,
  })

  const setConfig = useCallback((config: SimulationConfig) => {
    setState((prev) => ({ ...prev, config, result: null, currentStep: -1 }))
  }, [])

  const setPrompt = useCallback((prompt: string) => {
    setState((prev) => ({ ...prev, prompt }))
  }, [])

  const setExpectedFilePaths = useCallback((paths: string[]) => {
    setState((prev) => ({ ...prev, expectedFilePaths: paths }))
  }, [])

  const setExpectedTools = useCallback((tools: string[]) => {
    setState((prev) => ({ ...prev, expectedTools: tools }))
  }, [])

  const loadPreset = useCallback((presetId: string) => {
    const preset = presets.find((p) => p.id === presetId)
    if (!preset) return
    setState({
      config: preset.config,
      prompt: preset.prompt,
      expectedFilePaths: preset.expectedFilePaths,
      expectedTools: preset.expectedTools,
      result: null,
      currentStep: -1,
      isPlaying: false,
      selectedPresetId: presetId,
    })
  }, [])

  const execute = useCallback(() => {
    const result = runSimulation(
      state.prompt,
      state.config,
      state.expectedFilePaths,
      state.expectedTools,
    )
    setState((prev) => ({ ...prev, result, currentStep: -1, isPlaying: false }))
  }, [state.prompt, state.config, state.expectedFilePaths, state.expectedTools])

  const setCurrentStep = useCallback((step: number) => {
    setState((prev) => ({ ...prev, currentStep: step }))
  }, [])

  const setIsPlaying = useCallback((playing: boolean) => {
    setState((prev) => ({ ...prev, isPlaying: playing }))
  }, [])

  const visibleEvents = useMemo((): TimelineEvent[] => {
    if (!state.result) return []
    if (state.currentStep < 0) return []
    return state.result.events.filter((e) => e.step <= state.currentStep)
  }, [state.result, state.currentStep])

  const currentContextItems = useMemo((): ContextItem[] => {
    return visibleEvents.flatMap((e) => e.contextImpact)
  }, [visibleEvents])

  const currentTokens = useMemo(() => {
    return calculateTotalTokens(currentContextItems)
  }, [currentContextItems])

  const contextLevel = useMemo(() => {
    return getContextLevel(currentTokens, state.config.maxContextTokens)
  }, [currentTokens, state.config.maxContextTokens])

  return {
    state,
    setConfig,
    setPrompt,
    setExpectedFilePaths,
    setExpectedTools,
    loadPreset,
    execute,
    setCurrentStep,
    setIsPlaying,
    visibleEvents,
    currentContextItems,
    currentTokens,
    contextLevel,
  }
}
