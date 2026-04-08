import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface TimelinePlayerProps {
  currentStep: number
  totalSteps: number
  isPlaying: boolean
  onPlay: () => void
  onPause: () => void
  onNext: () => void
  onReset: () => void
}

export function TimelinePlayer({
  currentStep,
  totalSteps,
  isPlaying,
  onPlay,
  onPause,
  onNext,
  onReset,
}: TimelinePlayerProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-700">
      <button
        onClick={isPlaying ? onPause : onPlay}
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center transition-colors',
          'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30',
        )}
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </button>
      <button
        onClick={onNext}
        disabled={currentStep >= totalSteps - 1}
        className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-800 text-slate-400 hover:bg-slate-700 disabled:opacity-30"
      >
        <SkipForward className="w-4 h-4" />
      </button>
      <button
        onClick={onReset}
        className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-800 text-slate-400 hover:bg-slate-700"
      >
        <RotateCcw className="w-4 h-4" />
      </button>
      <div className="flex-1" />
      <span className="text-xs text-slate-500">
        {currentStep >= 0 ? currentStep + 1 : 0} / {totalSteps}
      </span>
    </div>
  )
}
