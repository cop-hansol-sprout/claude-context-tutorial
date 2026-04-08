import type { ReactNode } from 'react'

interface ThreePanelProps {
  left: ReactNode
  center: ReactNode
  right: ReactNode
}

export function ThreePanel({ left, center, right }: ThreePanelProps) {
  return (
    <div className="flex h-screen">
      <div className="w-80 min-w-72 border-r border-slate-700 overflow-y-auto bg-slate-900/50">
        {left}
      </div>
      <div className="flex-1 min-w-96 overflow-y-auto">
        {center}
      </div>
      <div className="w-80 min-w-72 border-l border-slate-700 overflow-y-auto bg-slate-900/50">
        {right}
      </div>
    </div>
  )
}
