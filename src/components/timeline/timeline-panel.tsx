import type { TimelineEvent } from '@/types'
import { TimelineEventCard } from './timeline-event'
import { TimelinePlayer } from './timeline-player'

interface TimelinePanelProps {
  events: TimelineEvent[]
  currentStep: number
  isPlaying: boolean
  onPlay: () => void
  onPause: () => void
  onNext: () => void
  onReset: () => void
}

export function TimelinePanel({
  events,
  currentStep,
  isPlaying,
  onPlay,
  onPause,
  onNext,
  onReset,
}: TimelinePanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-slate-700">
        <h2 className="text-sm font-semibold text-slate-200">Lifecycle Timeline</h2>
      </div>

      <TimelinePlayer
        currentStep={currentStep}
        totalSteps={events.length}
        isPlaying={isPlaying}
        onPlay={onPlay}
        onPause={onPause}
        onNext={onNext}
        onReset={onReset}
      />

      <div className="flex-1 overflow-y-auto py-2">
        {events.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm text-slate-600">
            시뮬레이션을 실행하면 타임라인이 표시됩니다
          </div>
        ) : (
          events.map((event) => (
            <TimelineEventCard
              key={event.step}
              event={event}
              isActive={event.step <= currentStep}
              isCurrent={event.step === currentStep}
            />
          ))
        )}
      </div>
    </div>
  )
}
