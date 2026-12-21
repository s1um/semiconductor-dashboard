# 반도체 공정 운영 대시보드

「AI로 만드는 반도체 공정 대시보드」 특강 8회차까지의 완성 코드입니다.

```
장비(가상 데이터) → 데이터 서버 → 내 대시보드 → DB
                  data-server/    src/          PostgreSQL
```

## 실행하기

Node.js LTS(20.12 이상)가 필요합니다.

1. 패키지를 설치합니다.

   ```
   npm install
   npm install --prefix data-server
   ```

2. Neon이나 Supabase 같은 곳에서 무료 PostgreSQL을 만들고 접속 주소를 복사합니다.

3. `.env.example`을 복사해 `.env`로 이름을 바꾸고 값을 채웁니다.
   - `DATABASE_URL`: 2번에서 복사한 주소
   - `JWT_SECRET`: `npm run secret`이 출력한 값

4. 테이블을 만들고 기본 데이터를 넣습니다.

   ```
   npm run db:migrate
   npm run db:seed
   ```

5. 터미널 두 개에서 각각 실행하고 http://localhost:3000 을 엽니다.

   ```
   npm run data
   npm run dev
   ```

| 계정 | 비밀번호 | 역할 |
|---|---|---|
| admin@test.com | test1234 | 관리자 (설비 등록 · 삭제 가능) |
| operator@test.com | test1234 | 작업자 (보기만) |

데이터 서버를 켜고 약 20초가 지나면 라인 3이 과열되어 알람이 울립니다. 이후 90초마다 반복됩니다.

데이터 서버 없이 보려면 `.env`의 `NEXT_PUBLIC_DATA_SERVER_URL`을 비우고 `npm run dev`를 다시 실행하세요. 브라우저가 만든 가짜 데이터로 움직이고, 이때의 알람은 DB에 저장되지 않습니다.

## 회차별로 볼 파일

| 회차 | 주제 | 파일 |
|---|---|---|
| 2 | 컴포넌트, 프로젝트 설명서 | `src/components/KpiCard.tsx` `LiveLines.tsx` `Clock.tsx`, `CLAUDE.md` |
| 3 | 라우팅, 전역 상태 | `src/app/dashboard/`, `src/store/useLineStore.ts` |
| 4 | API와 Server Action | `src/app/api/equipment/route.ts`, `src/app/actions/equipment.ts` |
| 5 | DB와 Prisma | `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/prisma.ts` |
| 6 | 로그인, 권한, CORS | `src/app/actions/auth.ts`, `src/proxy.ts`, `src/lib/auth.ts`, `data-server/index.js` |
| 7 | 차트 4종, 가짜 데이터 | `src/components/charts/`, `src/hooks/useMockMetrics.ts` |
| 8 | 실시간, 이벤트 규격 | `src/hooks/useMetrics.ts`, `src/lib/types.ts`, `data-server/` |

가짜 데이터와 실시간 데이터를 바꾸는 곳은 `src/components/MetricsProvider.tsx`의 `useSource` 한 줄입니다.

4회차의 메모리 저장소는 5회차에서 DB로 바뀌므로 이 코드에는 없습니다. 설비 화면도 DB를 바로 읽고, `/api/equipment`는 다른 앱이 목록을 가져갈 때 쓰는 창구로 남겨 두었습니다.

## CORS 시연

데이터 서버를 켠 상태에서 브라우저 콘솔에 붙여 넣습니다. http://localhost:3000 에서는 값이 나오고, 허용 명단에 없는 사이트에서는 막힙니다.

```js
fetch("http://localhost:4000/metrics").then((r) => r.json()).then(console.log)
```

## 화면 값의 뜻

- **가동률**: 이벤트 규격에 가동률 값이 없어서, 최근 60초 중 80℃ 이내로 돌아간 비율로 계산합니다.
- **가동 라인**: 데이터가 들어오고 있는 라인 수입니다.
- **불량 원인**: 규격에 없는 값이라 `src/lib/mock.ts`에 적어 둔 예시 데이터입니다.

## 배포하기

1. GitHub에 올립니다. `git status`에 `.env`가 보이지 않는지 먼저 확인하세요.
2. 데이터 서버를 Railway나 Render처럼 서버를 계속 켜 두는 곳에 올립니다. 폴더는 `data-server`, 실행 명령은 `npm start`입니다.
3. Vercel에서 저장소를 연결하고 환경 변수 3개를 넣습니다. `NEXT_PUBLIC_DATA_SERVER_URL`은 `wss://`로 시작해야 하고, 값을 바꾸면 다시 배포해야 적용됩니다.
4. 데이터 서버의 `ALLOWED_ORIGINS`에 Vercel 주소를 추가합니다.
5. 주소를 공개하기 전에 실습용 계정의 비밀번호를 바꾸세요.

## 막힐 때

| 증상 | 확인할 것 |
|---|---|
| 로그인 화면에 DB 연결 오류 | `DATABASE_URL`이 맞는지, `npm run db:migrate`를 했는지 |
| `JWT_SECRET` 오류 | `.env`에 32자 이상으로 넣고 서버를 다시 켰는지 |
| "연결 끊김" 표시 | `npm run data`가 켜져 있는지, `ALLOWED_ORIGINS`에 화면 주소가 있는지 |
