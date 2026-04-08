import type { SimulationConfig, SimulationResult } from '@/types'
import { calculateTotalTokens } from './context-calculator'
import { generateTimeline } from './timeline-generator'

export function runSimulation(
  prompt: string,
  config: SimulationConfig,
  expectedFilePaths: string[],
  expectedTools: string[],
): SimulationResult {
  const events = generateTimeline(prompt, config, expectedFilePaths, expectedTools)

  const allContextItems = events.flatMap((e) => e.contextImpact)
  const totalTokens = calculateTotalTokens(allContextItems)

  return {
    events,
    totalTokens,
    contextItems: allContextItems,
  }
}
