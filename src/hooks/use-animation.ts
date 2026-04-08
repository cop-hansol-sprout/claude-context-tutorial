import { useEffect, useRef, useCallback } from 'react'

interface UseAnimationOptions {
  totalSteps: number
  currentStep: number
  isPlaying: boolean
  intervalMs?: number
  onStep: (step: number) => void
  onComplete: () => void
}

export function useAnimation({
  totalSteps,
  currentStep,
  isPlaying,
  intervalMs = 1200,
  onStep,
  onComplete,
}: UseAnimationOptions) {
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!isPlaying) {
      clearTimer()
      return
    }

    timerRef.current = setInterval(() => {
      const nextStep = currentStep + 1
      if (nextStep >= totalSteps) {
        onStep(totalSteps - 1)
        onComplete()
        clearTimer()
      } else {
        onStep(nextStep)
      }
    }, intervalMs)

    return clearTimer
  }, [isPlaying, currentStep, totalSteps, intervalMs, onStep, onComplete, clearTimer])

  return { clearTimer }
}
