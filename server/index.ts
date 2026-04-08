import express from 'express'
import cors from 'cors'
import { execFile } from 'child_process'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT ?? 3001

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
})
