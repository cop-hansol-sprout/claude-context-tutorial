import express from 'express'
import cors from 'cors'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { watch, readFileSync, writeFileSync, existsSync, statSync } from 'fs'
import { resolve, basename } from 'path'

const execFileAsync = promisify(execFile)

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT ?? 3001
const LOG_FILE = '/tmp/claude-context-events.jsonl'

// 토큰 추정 (실제 값은 아니지만 교육 목적으로 충분)
function estimateTokens(toolName: string, input: Record<string, unknown>): number {
  switch (toolName) {
    case 'Read': return 800
    case 'Edit': return 300
    case 'Write': return 400
    case 'Bash': return 200
    case 'Glob': return 100
    case 'Grep': return 150
    case 'Agent': return 500
    case 'Skill': return 2000
    default: return 200
  }
}

// ── SSE: 실시간 이벤트 스트리밍 ──

app.get('/api/events/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'Access-Control-Allow-Origin': '*',
  })

  // 기존 이벤트 전송
  if (existsSync(LOG_FILE)) {
    const existing = readFileSync(LOG_FILE, 'utf-8').trim()
    if (existing) {
      for (const line of existing.split('\n')) {
        if (line.trim()) {
          try {
            const parsed = JSON.parse(line)
            parsed.estimatedTokens = estimateTokens(
              parsed.data?.tool_name ?? '',
              parsed.data?.tool_input ?? {},
            )
            res.write(`data: ${JSON.stringify(parsed)}\n\n`)
          } catch { /* skip malformed */ }
        }
      }
    }
  }

  // 파일 변경 감시
  let lastSize = existsSync(LOG_FILE)
    ? readFileSync(LOG_FILE, 'utf-8').length
    : 0

  const watcher = watch(LOG_FILE, { persistent: false }, () => {
    try {
      const content = readFileSync(LOG_FILE, 'utf-8')
      const newContent = content.slice(lastSize)
      lastSize = content.length

      for (const line of newContent.split('\n')) {
        if (line.trim()) {
          try {
            const parsed = JSON.parse(line)
            parsed.estimatedTokens = estimateTokens(
              parsed.data?.tool_name ?? '',
              parsed.data?.tool_input ?? {},
            )
            res.write(`data: ${JSON.stringify(parsed)}\n\n`)
          } catch { /* skip */ }
        }
      }
    } catch { /* file might not exist yet */ }
  })

  // 로그 파일이 없으면 생성
  if (!existsSync(LOG_FILE)) {
    writeFileSync(LOG_FILE, '')
  }

  req.on('close', () => {
    watcher.close()
  })
})

// ── 파일 토큰 추정 ──

const CHARS_PER_TOKEN = 3.5 // 영문 기준, 한국어는 ~2

app.post('/api/estimate-files', (req, res) => {
  const { claudeMdPath, rulePaths } = req.body as {
    claudeMdPath?: string
    rulePaths?: string[]
  }

  const results: { name: string; type: string; path: string; tokens: number; exists: boolean }[] = []

  // CLAUDE.md
  if (claudeMdPath) {
    const p = resolve(claudeMdPath)
    const exists = existsSync(p)
    const tokens = exists
      ? Math.round(readFileSync(p, 'utf-8').length / CHARS_PER_TOKEN)
      : 0
    results.push({ name: 'CLAUDE.md', type: 'claude-md', path: p, tokens, exists })
  }

  // Rule 파일들
  if (rulePaths) {
    for (const rp of rulePaths) {
      const p = resolve(rp)
      const exists = existsSync(p)
      const tokens = exists
        ? Math.round(readFileSync(p, 'utf-8').length / CHARS_PER_TOKEN)
        : 0
      results.push({ name: basename(p), type: 'rule', path: p, tokens, exists })
    }
  }

  res.json({ files: results })
})

// ── 로그 초기화 ──

app.post('/api/events/clear', (_req, res) => {
  writeFileSync(LOG_FILE, '')
  res.json({ ok: true })
})

// ── 기존 엔드포인트 ──

app.post('/api/execute', async (req, res) => {
  const { prompt, workingDir } = req.body as {
    prompt?: string
    workingDir?: string
  }

  if (!prompt) {
    res.status(400).json({ error: 'prompt is required' })
    return
  }

  try {
    const { stdout } = await execFileAsync(
      'claude',
      ['-p', prompt, '--output-format', 'json'],
      {
        cwd: workingDir ?? process.cwd(),
        timeout: 60_000,
        maxBuffer: 10 * 1024 * 1024,
      },
    )

    const result = JSON.parse(stdout)

    res.json({
      result,
      contextUsage: {
        note: '실제 컨텍스트 사용량은 claude -p 출력에서 추출됩니다.',
      },
      events: [],
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    res.status(500).json({ error: message })
  }
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`Claude Context Tutorial 백엔드: http://localhost:${PORT}`)
  console.log(`이벤트 로그: ${LOG_FILE}`)
})
