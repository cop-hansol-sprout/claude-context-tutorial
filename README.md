# Claude Context Tutorial

Claude Code의 컨텍스트 윈도우 관리 전략과 에이전트 라이프사이클을 시각적으로 학습하는 인터랙티브 데모 앱.

## 데모

GitHub Pages (시뮬레이션 모드 전용): https://cop-hansol-sprout.github.io/claude-context-tutorial/

## 왜 이 도구가 필요한가?

Claude Code는 CLAUDE.md, MEMORY.md, 스킬, 규칙, 훅, MCP 서버 등 다양한 확장 포인트를 가지고 있습니다. 하지만 이것들이 **언제, 어떻게** 컨텍스트 윈도우에 적재되는지 초심자가 직관적으로 이해하기 어렵습니다.

이 도구는 두 가지 방식으로 그 과정을 시각화합니다:

- **시뮬레이션 모드** - 프리셋 시나리오로 컨텍스트 적재 흐름을 애니메이션으로 체험
- **라이브 모드** - 실제 Claude Code 세션의 도구 호출을 실시간으로 추적

## 기능

### 시뮬레이션 모드 (GitHub Pages / 로컬)

3-패널 레이아웃으로 구성됩니다.

| 패널 | 역할 |
|------|------|
| **Input & Config** (좌측) | 프롬프트, 스킬/규칙/훅 설정, 토큰 슬라이더 |
| **Lifecycle Timeline** (중앙) | 이벤트 순서를 애니메이션으로 재생 |
| **Context Visualizer** (우측) | 게이지 바 + 색상 그리드로 토큰 사용량 시각화 |

#### 12개 프리셋 시나리오

**기본 시나리오 (1-5)**
| # | 이름 | 학습 포인트 |
|---|------|------------|
| 1 | 세션 시작 | CLAUDE.md, MEMORY.md, MCP 도구의 기본 적재 흐름 |
| 2 | 스킬 트리거 | 프롬프트-스킬 description 매칭으로 자동 로드 |
| 3 | 조건부 규칙 | 파일 경로 접근 시 Rule 동적 적재 |
| 4 | 훅 가로채기 | Bash 도구 호출 시 PreToolUse 훅 실행 |
| 5 | 컨텍스트 폭발 | 큰 CLAUDE.md + 다수 MCP + 스킬 동시 로드 |

**복합 시나리오 (6-12)**
| # | 이름 | 학습 포인트 |
|---|------|------------|
| 6 | 풀스택 버그 수정 | 스킬 2개 + 규칙 3개 + 훅 2개 연쇄 트리거 |
| 7 | 스킬 연쇄 로드 | 프롬프트 1개가 스킬 3개(DB+API+FE) 동시 트리거 |
| 8 | 규칙 연쇄 반응 | 5개 디렉토리 탐색 → 5개 규칙 순차 적재 |
| 9 | 훅 집중 사격 | Edit→Bash→Write 반복, Pre/Post 훅 교차 실행 |
| 10 | MCP 지연 로딩 | 31개 MCP 도구 → Tool Search 모드 자동 전환 |
| 11 | 실전 개발 세션 | 스킬+규칙+훅+파일 6개, 리얼한 개발 흐름 |
| 12 | 컨텍스트 예산 관리 | 최소 CLAUDE.md(1K) + 많은 스킬의 효율적 설정 |

#### 컨텍스트 적재 규칙 (시뮬레이션에 반영됨)

- **CLAUDE.md** - 길이에 관계없이 항상 전체 적재 (고정)
- **MEMORY.md** - 처음 200줄까지만 적재 (고정)
- **MCP 도구** - 전체 토큰이 컨텍스트의 10% 초과 시 Tool Search 모드로 전환 (지연 로딩)
- **스킬** - 시작 시 이름+설명만 적재, 호출 시 전체 본문 로드 (지연)
- **조건부 규칙** - 파일 경로가 glob 패턴에 매칭될 때 동적 적재 (지연)

### 라이브 모드 (로컬 전용)

실제 Claude Code 세션의 도구 호출을 실시간으로 추적합니다.

**구성요소:**
- **이벤트 타임라인** - PreToolUse/PostToolUse 이벤트를 시간순으로 표시
- **세션 필터** - 여러 세션 동시 사용 시 특정 세션만 필터링
- **도구별 히스토그램** - 도구/스킬/훅 카테고리별 호출 빈도 바 차트
- **베이스 컨텍스트 설정** - CLAUDE.md, Rule 파일 경로를 입력하면 토큰 추정
- **고정 vs 동적 비율** - 베이스 컨텍스트 대비 동적 토큰 비율 시각화

**동작 원리:**
```
Claude Code 세션
  ├── PreToolUse 훅 → /tmp/claude-context-events.jsonl에 기록
  ├── PostToolUse 훅 → /tmp/claude-context-events.jsonl에 기록
  └── 백엔드가 파일 변경 감지 → SSE로 프론트에 중계
```

## 시작하기

### 시뮬레이션 모드만 사용

```bash
git clone https://github.com/cop-hansol-sprout/claude-context-tutorial.git
cd claude-context-tutorial
npm install
npm run dev
```

브라우저에서 `http://localhost:5173/claude-context-tutorial/` 접속

### 라이브 모드까지 사용

**1. 프로젝트 실행**

```bash
# 터미널 1: 프론트엔드
npm run dev

# 터미널 2: 백엔드
PORT=3099 npm run dev:server
```

**2. Claude Code 훅 등록**

프로젝트의 `.claude/settings.json` (또는 `settings.local.json`)에 추가:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "/path/to/claude-context-tutorial/scripts/log-event.sh PreToolUse"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "/path/to/claude-context-tutorial/scripts/log-event.sh PostToolUse"
          }
        ]
      }
    ]
  }
}
```

> `/path/to/` 를 실제 클론한 경로로 변경하세요.

**3. 브라우저에서 확인**

1. `http://localhost:5173/claude-context-tutorial/` 접속
2. 상단 **라이브** 탭 클릭
3. **연결** 버튼 클릭
4. 우측 패널에서 CLAUDE.md 경로 입력 > **적용**
5. Claude Code에서 작업하면 이벤트가 실시간 표시

## 기술 스택

| 항목 | 기술 |
|------|------|
| 빌드 | Vite |
| UI | React 19 + TypeScript |
| 스타일링 | Tailwind CSS v4 |
| 아이콘 | Lucide React |
| 테스트 | Vitest + Testing Library |
| 백엔드 | Express (라이브 모드) |
| 배포 | GitHub Pages + GitHub Actions |

## 프로젝트 구조

```
src/
├── engine/              # 시뮬레이션 엔진
│   ├── simulation-engine.ts
│   ├── context-calculator.ts
│   └── timeline-generator.ts
├── data/
│   └── presets.ts       # 12개 프리셋 시나리오
├── hooks/
│   ├── use-simulation.ts
│   ├── use-animation.ts
│   └── use-live-events.ts
├── components/
│   ├── config-panel/    # 좌측: 입력 & 설정
│   ├── timeline/        # 중앙: 타임라인
│   ├── context-visualizer/  # 우측: 컨텍스트 시각화
│   ├── live/            # 라이브 모드
│   └── layout/          # 3-패널 레이아웃
├── types/
│   └── index.ts
└── App.tsx

server/
└── index.ts             # 라이브 모드 백엔드 (SSE + claude -p)

scripts/
└── log-event.sh         # Claude Code 훅 이벤트 로거
```

## 라이선스

MIT
