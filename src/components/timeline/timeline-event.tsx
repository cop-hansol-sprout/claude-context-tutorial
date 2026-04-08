import { cn } from '@/lib/utils'
import type { TimelineEvent as TEvent } from '@/types'
import {
  Play,
  Zap,
  FileText,
  Shield,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react'

const eventConfig: Record<
  TEvent['type'],
  { icon: typeof Play; color: string; bg: string }
> = {
  'session-start': { icon: Play, color: 'text-green-400', bg: 'bg-green-400/10' },
  'skill-match': { icon: Zap, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  'tool-use': { icon: FileText, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  'rule-trigger': { icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  'hook-intercept': { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-400/10' },
  'complete': { icon: CheckCircle, color: 'text-slate-400', bg: 'bg-slate-400/10' },
}

interface TimelineEventProps {
  event: TEvent
  isActive: boolean
  isCurrent: boolean
}

export function TimelineEventCard({ event, isActive, isCurrent }: TimelineEventProps) {
  const config = eventConfig[event.type]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'flex gap-3 px-4 py-3 transition-all duration-300',
        isActive ? 'opacity-100' : 'opacity-30',
        isCurrent && 'bg-slate-800/50 ring-1 ring-slate-600 rounded-lg mx-2',
      )}
    >
      <div className="flex flex-col items-center shrink-0">
        <div
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center',
            config.bg,
          )}
        >
          <Icon className={cn('w-4 h-4', config.color)} />
        </div>
        {isActive && (
          <div className="w-px flex-1 bg-slate-700 mt-1" />
        )}
      </div>
      <div className="min-w-0 pb-2">
        <div className="flex items-center gap-2">
          <span className={cn('text-sm font-medium', config.color)}>
            {event.label}
          </span>
          <span className="text-[10px] text-slate-600">Step {event.step}</span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
          {event.description}
        </p>
        {event.contextImpact.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {event.contextImpact.map((item, i) => (
              <span
                key={i}
                className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300"
              >
                +{item.tokens.toLocaleString()} tokens
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
