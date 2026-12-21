@AGENTS.md

## 프로젝트
반도체 공정 대시보드 (Next.js 16, TypeScript, Prisma, PostgreSQL)

## 구조
- `src/app`: 페이지, Server Action(`actions/`), API(`api/`)
- `src/components`: 화면 블록. 차트는 `charts/`, 공용 틀은 `EChart.tsx`
- `src/hooks`: 데이터 출처. `useMockMetrics`와 `useMetrics`는 같은 모양(`MetricsSource`)을 돌려준다
- `data-server`: 실시간 데이터 서버 (Express + Socket.io), 따로 실행하고 따로 배포한다

## 규칙
- 서버 작업은 Server Action 우선, 외부에 열어야 할 때만 API
- 스타일은 Tailwind, 색은 `globals.css`의 이름으로만
- 새 패키지 설치 전에 먼저 물어볼 것
- 설비를 바꾸는 Server Action은 맨 앞에서 `requireAdmin()`을 부를 것
- 비밀 값은 `.env`에만. 코드와 채팅에 적지 않는다
- 이벤트 규격(`src/lib/types.ts`)을 바꾸면 `data-server/simulator.js`도 함께 바꾼다
- 여러 파일을 고치는 작업은 계획을 먼저 보여 주고 승인을 받는다
