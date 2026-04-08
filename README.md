# Claude Context Tutorial

Claude Code의 컨텍스트 윈도우 관리 전략과 에이전트 라이프사이클을 시각적으로 학습하는 인터랙티브 데모 앱.

## 데모

GitHub Pages: https://cop-hansol-sprout.github.io/claude-context-tutorial/

## 기능

- **Context Visualizer** - 컨텍스트 윈도우 토큰 사용량을 게이지 바와 색상 그리드로 시각화
- **Lifecycle Timeline** - 세션 시작부터 완료까지 이벤트 순서를 애니메이션으로 재생
- **5개 프리셋 시나리오** - 세션 시작, 스킬 트리거, 조건부 규칙, 훅 가로채기, 컨텍스트 폭발
- **커스텀 설정** - 스킬, 규칙, 훅, 토큰 크기를 직접 조절하여 시뮬레이션
- **실제 연동 모드** - `claude -p` 헤드리스 모드로 실제 Claude Code 세션 실행 (로컬)

## 시작하기

```bash
# 설치
npm install

# 개발 서버 (시뮬레이션 모드)
npm run dev

# 실제 Claude Code 연동 백엔드 (별도 터미널)
npm run dev:server
```

## 기술 스택

- Vite + React + TypeScript
- Tailwind CSS v4
- Lucide Icons
- Express (실제 연동 백엔드)

## 라이선스

MIT
