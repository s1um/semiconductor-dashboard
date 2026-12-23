# 팀원 안내서: 반도체 공정 대시보드

처음 합류한 팀원이 프로젝트를 실행하고, 서로 충돌 없이 작업하기 위한 문서입니다.
배포 방법과 오류 해결은 [README.md](README.md)에 있습니다.

## 1. 무엇을 만드나요

반도체 생산 라인 4개의 수율과 설비 온도를 실시간으로 보여 주고, 온도가 80℃를 넘으면 알람을 띄우는 웹 대시보드입니다. 실제 장비 대신 가상 데이터를 씁니다.

```
데이터 서버 (data-server/)  →  대시보드 (src/)  →  DB (PostgreSQL)
1초마다 가상 데이터 전송        화면 표시, 로그인      계정, 설비, 알람 저장
```

지금 동작하는 화면입니다.

| 주소 | 내용 | 볼 수 있는 사람 |
|---|---|---|
| `/login` | 로그인 | 누구나 |
| `/dashboard` | 전체 공정 현황 (수율, 온도, 가동률, 알람) | 로그인한 사람 |
| `/dashboard/lines/1` ~ `4` | 라인별 상세 | 로그인한 사람 |
| `/dashboard/equipment` | 설비 등록과 삭제 | 관리자 |
| `/preview` | DB와 로그인 없이 보는 현황 화면 | 개발 중에만 열림 |

**기술**: Next.js 16, React 19, TypeScript, Tailwind CSS 4, ECharts, Zustand, Prisma 7, PostgreSQL, Express, Socket.io

## 2. 처음 한 번만 할 일

Node.js 20.12 이상과 Git이 필요합니다.

```
git clone https://github.com/s1um/semiconductor-dashboard.git
cd semiconductor-dashboard
npm install
npm install --prefix data-server
```

그다음 `.env.example`을 복사해 `.env`를 만들고 값을 채웁니다.

| 이름 | 넣을 값 |
|---|---|
| `DATABASE_URL` | PostgreSQL 접속 주소. 각자 Neon이나 Supabase에서 무료로 만드는 것을 권장합니다. |
| `JWT_SECRET` | `npm run secret`이 출력한 값 |
| `NEXT_PUBLIC_DATA_SERVER_URL` | `ws://localhost:4000`. `.env.example`에는 비어 있으니 직접 적습니다. 비워 두면 브라우저가 만든 가짜 데이터로 움직이고 알람도 DB에 저장되지 않습니다. |

마지막으로 테이블과 기본 데이터를 만듭니다.

```
npm run db:migrate
npm run db:seed
```

> 화면만 만들 거라면 DB 준비를 미뤄도 됩니다. `NEXT_PUBLIC_DATA_SERVER_URL`을 비우고 `npm run dev`를 켠 뒤 http://localhost:3000/preview 를 여세요.

## 3. 매일 실행하기

터미널 두 개에서 각각 실행하고 http://localhost:3000 을 엽니다.

```
npm run data
```

```
npm run dev
```

| 실습용 계정 | 비밀번호 | 역할 |
|---|---|---|
| admin@test.com | test1234 | 관리자 |
| operator@test.com | test1234 | 작업자 (보기만) |

데이터 서버를 켜고 약 20초 뒤 라인 3이 과열되고 알람이 뜨면 정상입니다. 90초마다 반복되는 시연용 동작입니다.

## 4. 어디를 고치면 되나요

| 하고 싶은 일 | 볼 곳 |
|---|---|
| 현황 화면의 배치 | `src/components/DashboardClient.tsx` |
| 라인 상세 화면 | `src/components/LineDetailClient.tsx` |
| 메뉴 | `src/components/Sidebar.tsx` |
| 차트 | `src/components/charts/` (공용 틀은 `EChart.tsx`) |
| 화면 색 | `src/app/globals.css` |
| 라인 목록, 온도 기준, 공정 종류 | `src/lib/constants.ts` |
| 설비 등록과 삭제 | `src/app/actions/equipment.ts` |
| 로그인과 권한 | `src/app/actions/auth.ts`, `src/lib/auth.ts`, `src/proxy.ts` |
| DB 조회 | `src/lib/queries.ts` |
| DB 구조 | `prisma/schema.prisma` |
| 실시간 데이터 수신 | `src/hooks/useMetrics.ts` |
| 가상 데이터 생성 | `data-server/simulator.js`, `src/lib/mock.ts` |

## 5. 역할 분담 (초안)

한 사람이 공정 하나와 공통 업무 하나를 함께 맡습니다. 공정과 공통 업무는 [사전조사 가이드](<반도체 공정 운영 대시보드 사전조사 가이드.md>)의 4명 기준 분배안을 따르고, 주로 고칠 곳은 처음에 정한 코드 담당을 이어받았습니다. 맡을 공정은 팀 회의에서 확정해 주세요.

| 담당 | 이름 | 공정 | 공통 업무 | 주로 고칠 곳 |
|---|---|---|---|---|
| A | 심재윤 | 포토 | 화면 구성과 디자인 규칙 | `src/components/`, `src/app/globals.css` |
| B | 김희수 | 식각 | 데이터 형식과 가상 데이터 생성 | `data-server/`, `src/hooks/`, `src/lib/types.ts`, `src/lib/mock.ts` |
| C | 김민석 | 증착 (산화 포함) | 지표 계산식과 경보 규칙, 서버와 DB | `src/app/actions/`, `src/app/api/`, `prisma/`, `src/lib/`의 나머지 파일 |
| D | 김민주 | EDS·수율 | 통합, 테스트, 발표 자료 | `README.md`, 배포(Vercel, Railway 또는 Render), Pull Request 확인 |

조사는 각자 맡은 공정을 하고, 코드는 공통 업무를 기준으로 나눕니다. 경보를 판정하는 코드는 B가 맡은 `data-server/simulator.js`와 `src/lib/mock.ts`에 있으므로, 경보 규칙을 바꿀 때는 B와 C가 함께 작업합니다.

**고치기 전에 팀에 먼저 알릴 파일**: `src/lib/types.ts`, `src/lib/constants.ts`, `prisma/schema.prisma`, `package.json`. 다른 사람의 작업에 바로 영향을 줍니다.

## 6. 코드 규칙

- 서버 작업은 Server Action으로 만듭니다. 다른 앱에 열어 줄 때만 API를 만듭니다.
- 설비를 바꾸는 Server Action은 맨 앞에서 `requireAdmin()`을 부릅니다. 버튼을 숨기는 것만으로는 막을 수 없습니다.
- 스타일은 Tailwind로 쓰고, 색은 `bg-panel`, `text-muted`처럼 `globals.css`에 정한 이름으로만 씁니다.
- `src/lib/types.ts`의 이벤트 규격을 바꾸면 `data-server/simulator.js`와 `src/lib/mock.ts`도 함께 바꿉니다.
- 온도 기준(80℃, 78℃)은 `src/lib/constants.ts`와 `data-server/simulator.js` 두 곳에 있으니 같이 바꿉니다.
- 새 패키지는 설치하기 전에 팀에 먼저 물어봅니다.
- Next.js 16은 이전 버전과 다른 점이 있습니다. 예를 들어 `middleware.ts`의 이름이 `proxy.ts`로 바뀌었습니다. 검색한 예제가 안 되면 `node_modules/next/dist/docs/`의 문서를 확인하세요.

## 7. Git으로 함께 작업하기 (제안)

`main`에 바로 올리지 않고, 작업마다 브랜치를 만들어 Pull Request로 합칩니다.

1. 최신 코드를 받고 브랜치를 만듭니다. 이름은 `feat/기능`, `fix/버그`처럼 짓습니다.

   ```
   git switch main
   git pull
   git switch -c feat/alarm-filter
   ```

2. 작업한 뒤 올리기 전에 검사합니다. 둘 다 오류가 없어야 합니다.

   ```
   npm run lint
   npm run build
   ```

3. 바꾼 파일을 확인하고 올립니다.

   ```
   git status
   git add 바꾼파일
   git commit -m "알람 목록에 라인 필터 추가"
   git push -u origin feat/alarm-filter
   ```

4. GitHub에서 Pull Request를 만들고 팀원 한 명의 확인을 받은 뒤 합칩니다.

저장소에 올리려면 초대가 필요합니다. 권한 오류가 나면 저장소 주인(s1um)에게 GitHub 아이디를 알려 주세요.

다른 사람의 변경을 받은 뒤에는 바뀐 파일에 따라 다음을 실행합니다.

| 바뀐 파일 | 실행할 명령 |
|---|---|
| `package.json` | `npm install` |
| `data-server/package.json` | `npm install --prefix data-server` |
| `prisma/` | `npx prisma generate`, `npm run db:migrate` |

## 8. 꼭 지킬 것

- **`.env`는 Git에 올리지 않습니다.** DB 주소와 `JWT_SECRET`은 단체 채팅방에도 적지 않습니다. 실수로 올렸다면 지우는 것으로 끝내지 말고 값을 새로 발급하세요.
- **DB를 같이 쓴다면** 한 사람이 바꾼 데이터와 테이블이 모두에게 보입니다. 구조를 바꾸기 전에 꼭 알려 주세요.
- **배포 주소를 공개하기 전에** 실습용 계정의 비밀번호를 바꿉니다.

## 9. 알아 둘 점

- 불량 원인 차트는 실시간 값이 아니라 `src/lib/mock.ts`에 적어 둔 예시 데이터입니다.
- 가동률은 최근 60초 중 80℃ 이내였던 비율로 계산한 값입니다.
- 알람은 로그인한 누군가가 대시보드를 켜 두었을 때만 DB에 저장됩니다. 아무도 보고 있지 않을 때 울린 알람은 남지 않습니다.
- 자동 테스트는 아직 없습니다. 기능을 바꾸면 관리자와 작업자 계정으로 직접 눌러 확인해 주세요.
