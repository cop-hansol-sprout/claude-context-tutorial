import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import type { TimelineEvent, ContextItem } from '@/types'

interface RawEvent {
  ts: number
  event: string
  data: {
    session_id?: string
    tool_name?: string
    tool_input?: Record<string, unknown>
  }
  estimatedTokens: number
}

interface LiveEvent {
  sessionId: string
  timeline: TimelineEvent
  tokens: number
}

function rawToLiveEvent(raw: RawEvent, step: number): LiveEvent {
  const toolName = raw.data?.tool_name ?? 'unknown'
  const isHook = raw.event.includes('Hook')

  let type: TimelineEvent['type'] = 'tool-use'
  if (isHook) type = 'hook-intercept'

  const filePath = raw.data?.tool_input?.file_path as string | undefined
  const command = raw.data?.tool_input?.command as string | undefined

  let label = `${toolName}`
  if (filePath) label += `: ${filePath.split('/').slice(-2).join('/')}`
  else if (command && command.length < 60) label += `: ${command}`
  else if (command) label += `: ${command.slice(0, 50)}...`

  const contextImpact: ContextItem[] = []
  if (raw.estimatedTokens > 0) {
    contextImpact.push({
      type: toolName === 'Read' ? 'file-read' : 'conversation',
      label: filePath ? filePath.split('/').pop()! : toolName,
      tokens: raw.estimatedTokens,
      loadedAt: step,
      loadType: 'lazy',
    })
  }

  return {
    sessionId: raw.data?.session_id ?? 'unknown',
    tokens: raw.estimatedTokens,
    timeline: {
      step,
      type,
      label,
      description: `${raw.event} - ${toolName}`,
      contextImpact,
    },
  }
}

const BACKEND_URL = 'http://localhost:3099'

export function useLiveEvents() {
  const [allEvents, setAllEvents] = useState<LiveEvent[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const stepRef = useRef(0)
  const eventSourceRef = useRef<EventSource | null>(null)

  // 세션 ID 목록
  const sessionIds = useMemo(() => {
    const ids = new Set(allEvents.map((e) => e.sessionId))
    return Array.from(ids)
  }, [allEvents])

  // 필터링된 이벤트
  const filteredEvents = useMemo(() => {
    if (!selectedSessionId) return allEvents
    return allEvents.filter((e) => e.sessionId === selectedSessionId)
  }, [allEvents, selectedSessionId])

  const events = useMemo(() => filteredEvents.map((e) => e.timeline), [filteredEvents])
  const totalTokens = useMemo(() => filteredEvents.reduce((s, e) => s + e.tokens, 0), [filteredEvents])

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    const es = new EventSource(`${BACKEND_URL}/api/events/stream`)
    eventSourceRef.current = es

    es.onopen = () => setIsConnected(true)

    es.onmessage = (msg) => {
      try {
        const raw: RawEvent = JSON.parse(msg.data)
        const liveEvent = rawToLiveEvent(raw, stepRef.current++)
        setAllEvents((prev) => [...prev, liveEvent])
      } catch { /* skip */ }
    }

    es.onerror = () => {
      setIsConnected(false)
      es.close()
    }
  }, [])

  const disconnect = useCallback(() => {
    eventSourceRef.current?.close()
    eventSourceRef.current = null
    setIsConnected(false)
  }, [])

  const clear = useCallback(async () => {
    await fetch(`${BACKEND_URL}/api/events/clear`, { method: 'POST' })
    setAllEvents([])
    setSelectedSessionId(null)
    stepRef.current = 0
  }, [])

  useEffect(() => {
    return () => {
      eventSourceRef.current?.close()
    }
  }, [])

  return {
    events,
    allEvents,
    isConnected,
    totalTokens,
    sessionIds,
    selectedSessionId,
    setSelectedSessionId,
    connect,
    disconnect,
    clear,
  }
}
