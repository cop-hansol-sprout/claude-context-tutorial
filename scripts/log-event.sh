#!/bin/bash
# Claude Code Hook - 이벤트를 JSONL 파일에 기록
# Usage: ./log-event.sh <event_type>
# stdin: Claude Code hook JSON data

EVENT_TYPE="${1:-unknown}"
LOG_FILE="/tmp/claude-context-events.jsonl"
INPUT=$(cat)
TIMESTAMP=$(date +%s%3N)

echo "{\"ts\":${TIMESTAMP},\"event\":\"${EVENT_TYPE}\",\"data\":${INPUT}}" >> "$LOG_FILE"
