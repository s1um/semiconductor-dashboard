# [담당 B · 김희수] 식각 공정 사전조사 & 공통 데이터 형식 초안

- **작성일**: 2026-12-23
- **담당 공정**: 식각 (Etching)
- **공통 업무**: 데이터 형식과 가상 데이터 생성 (`data-server/`, `src/hooks/`, `src/lib/types.ts`, `src/lib/mock.ts`)
- **대상 사용자**: 설비 엔지니어
- **데이터 방침**: 혼합 (실시간 화면은 `data-server/` 가상 데이터, 값 범위·이상 패턴은 공개 자료 참고)

---

## 1. 식각(Etching) 공정별 조사 양식

| 항목 | 작성 내용 |
| --- | --- |
| **공정 목적 (2문장)** | 포토 공정에서 형성된 감광액(PR) 패턴을 마스크로 삼아, 노출된 불필요한 박막을 화학적·물리적으로 제거해 웨이퍼 위에 회로 패턴을 실제로 새기는 공정이다. 이후 증착·배선 공정이 올바른 형상 위에 쌓일 수 있도록 수직 단면 프로파일과 목표 식각 깊이를 정밀하게 제어한다. |
| **앞 공정에서 받는 것 / 뒤 공정에 주는 영향** | - **앞 공정(`포토`, A 심재윤)에서 받는 것**: 감광액(PR) 패턴이 형성된 웨이퍼, 목표 선폭(CD), 오버레이 정렬 정보<br>- **뒤 공정(`증착`, C 김민석)에 주는 영향**: 식각 후 형성된 패턴 깊이·측벽 각도·표면 잔류물(폴리머/파티클) 상태가 뒤이은 증착의 스텝 커버리지와 보이드(void) 발생 여부에 직접 영향 |
| **주요 설비** | 건식 식각 설비: RIE(반응성 이온 식각), ICP(유도결합 플라즈마) 식각기, **Ion Mill Etcher**(PHM 2018 참고 설비) |
| **핵심 변수 5개 (이름, 단위, 정상 범위)** | 1. **챔버 압력 (`pressure`)**: `mTorr`, 정상 `5 ~ 100 mTorr` *(일반 플라즈마/RIE 문헌 범위; 대시보드 시뮬레이션 기준 예: 20 mTorr 가정값)*<br>2. **RF 파워 (`rf_power`)**: `W`, 정상 `50 ~ 1000 W` *(일반 RIE/ICP 문헌 범위; 소스 파워는 더 높을 수 있음)*<br>3. **척/웨이퍼 온도 (`temp`)**: `℃`, 정상 `-10 ~ 60 ℃` *(일반 표준/냉각 식각 문헌 범위; 기존 데모 기준 80℃ 초과 경보와 구분 필요 — 아래 가정값 협의)*<br>4. **Flowcool 헬륨 유량 (`flowcool_flow`)**: 단위(`sccm` 등, PHM 2018 `FLOWCOOLFLOWRATE`), 정상 범위는 **PHM 2018 정상 구간 기준 가정값 설정**<br>5. **Flowcool 헬륨 압력 (`flowcool_pressure`)**: 단위(`mTorr` 등, PHM 2018 `FLOWCOOLPRESSURE`), 정상 범위는 **PHM 2018 정상 구간 기준 가정값 설정** |
| **품질 지표 2개 (이름, 단위, 규격)** | 1. **식각 속도 (`etch_rate`)**: `nm/min`, 일반 범위 `100 ~ 2000+ nm/min` *(막질·설비별 상이, 화면 표시용 목표 규격은 가정값)*<br>2. **선택비 (`selectivity`)**: 비율(`:1`), 목표 `> 10:1` *(고난도 막질은 `> 30:1`, 문헌 일반값)* / 보조: **웨이퍼 내 비균일도 (`non_uniformity`)**: `%`, 목표 `< ±3% ~ ±5%` |
| **대표 이상 3개와 원인 변수** | 1. **과식각 / 미식각** → `rf_power`(과다/부족), `pressure`(라디칼·이온 충돌 변화), 식각 시간 불균일<br>2. **헬륨 냉각(Flowcool) 압력 이상 (PHM 2018 고장 1·2종)** → `flowcool_pressure` 하한 이탈(공급 제한/소규모 누출) 또는 상한 이탈(막힘·펌프 열화) → 웨이퍼 과열 및 식각률/균일도 저하<br>3. **헬륨 누출 (PHM 2018 고장 3종)** → O-ring/씰 열화로 `flowcool_pressure`·`flowcool_flow` 이상 및 챔버 진공(`IONGAUGEPRESSURE`) 변동 → 패턴 손상 및 파티클/오염 유발 |
| **경보 조건과 현장 조치** | - **주의(Warning)**: 관리 한계(`LCL` / `UCL`, 평소 `평균 ± 3σ` 가정값) 이탈 → 추이 모니터링 강화, 가스/냉각 유량·압력 점검<br>- **이상(Critical)**: 규격 한계(`LSL` / `USL`, 가정값) 이탈 → 해당 설비/라인 인터록·일시 정지, Flowcool 펌프·O-ring 누출 점검, PM(예방정비) 요청 |
| **어울리는 차트** | - **시간 추이 선 그래프 + LCL/UCL/LSL/USL 기준선**: 압력·RF 파워·Flowcool 압력/유량 실시간 변화<br>- **설비/라인별 막대·게이지 비교**: 어느 `ETCH-xx` 설비가 기준을 벗어났는지 즉시 확인<br>- **알람 타임라인 목록**: 주의/이상 발생 시각, 변수명, 현재값, 기준값, 조치 가이드 |
| **출처 링크 (문헌값 / 가정값 구분)** | - [SK하이닉스 뉴스룸: 반도체의 기본 전공정 — 식각](https://news.skhynix.co.kr/?p=13857) *(공정 원리)*<br>- [PHM Society: 2018 Data Challenge (Ion Mill Etch)](https://phmsociety.org/wp-content/uploads/2018/05/PHM-Data-Challenge-2018-vFinal-v2_0.pdf) *(24개 컬럼 구조 및 Flowcool 고장 유형 3종 — 문헌값)*<br>- 일반 플라즈마 식각 범위(압력 `5~100 mTorr`, RF 파워 `50~1000 W`, 온도 `-10~60 ℃`, 식각 속도 `100~2000+ nm/min`, 선택비 `>10:1`, 비균일도 `< ±3~5%`) *(문헌 일반값; 실제 라인별 `LCL/UCL/LSL/USL` 및 시뮬레이션 주기는 **가정값**으로 표시)* |

### 완료 기준 자체 점검
- [x] 변수마다 단위와 정상 범위, 출처(문헌값/가정값)가 있다
- [x] ‘어떤 변수가 변하면 어떤 불량이 난다’를 설명할 수 있다 *(예: `flowcool_pressure` 급락/누출 → 웨이퍼 과열 → 식각률·균일도 불량 / `pressure` 과다 → 이방성 저하 → 언더컷·선폭 변형 / `rf_power` 과다 → 마스크 손상·선택비 저하)*
- [ ] **앞뒤 공정 담당자와 연결 항목 확인 필요**: A(심재윤·포토)와 선폭(CD)/오버레이 연결 확인, C(김민석·증착)와 식각 후 깊이/표면 상태 및 **경보 규칙(LCL/UCL/LSL/USL)** 확정

---

## 2. 공통 데이터 형식 & 가상 데이터 설계 초안 (B → 팀 공유용)

### 원칙
- **기존 화면 안 깨지게 확장**: 현재 `src/lib/types.ts`의 `Metrics` / `LineMetric` / `AlarmEvent` 모양을 유지하면서, 가이드의 공통 열(`process`, `step_no`, `equipment_id`, `parameter`, `value`, `unit`, `lcl`, `ucl`, `lsl`, `usl`, `status`)을 단계적으로 추가한다.
- **우선순위 준수**: ① 어느 공정·설비가 이상한가 → ② 어떤 변수가 기준을 벗어났나 *(③ 수율과 연결하는 화면은 1·2 완료 후 확장하되, 연결에 쓰는 `lotId`/`waferId`는 처음부터 모든 측정값에 넣는다)*.

### 제안 타입 구조 (`src/lib/types.ts` 협의안)

```ts
export type ProcessCode = "PHOTO" | "ETCH" | "DEP" | "EDS";
export type MetricStatus = "NORMAL" | "WARNING" | "CRITICAL"; // 정상 / 주의 / 이상

/** 공정별 단일 센서/지표 측정값 (가이드 공통 열 반영) */
export type ParameterReading = {
  timestamp: number;        // epoch ms
  lotId: string;            // 필수. 예: "L001"
  waferId: string;          // 필수. 예: "W05"
  process: ProcessCode;     // PHOTO | ETCH | DEP | EDS
  stepNo: number;           // 공정 반복 단계 번호 (예: 12)
  lineId: number;           // 기존 라인 1~4와 연결
  equipmentId: string;      // 예: "ETCH-02"
  parameter: string;        // 예: "pressure", "rf_power", "flowcool_pressure"
  value: number;
  unit: string;             // 예: "mTorr", "W", "℃", "%"
  lcl: number | null;       // 관리 하한 (가정값/통계값). 한계가 없으면 null
  ucl: number | null;       // 관리 상한
  lsl: number | null;       // 규격 하한
  usl: number | null;       // 규격 상한
  status: MetricStatus;
};

/** alarm 이벤트 확장안 (C 김민석과 경보 규칙 합의 후 확정) */
export type AlarmEventV2 = {
  ts: number;
  lineId: number;
  process: ProcessCode;
  equipmentId: string;
  parameter: string;
  level: "WARNING" | "CRITICAL"; // 관리 한계 초과=주의, 규격 한계 초과=이상
  type: string;                  // 예: "TEMP_HIGH", "FLOWCOOL_LEAK", "PRESSURE_HIGH"
  value: number;
  threshold: number;
  unit: string;
  message: string;
};
```

> **한쪽 한계만 있는 지표**: 없는 한계는 생략하지 않고 `null`로 보내며, 등급을 판정할 때 건너뛴다. 예: 수율은 `ucl`·`usl`이 `null`, 불균일도와 접촉 저항은 `lcl`·`lsl`이 `null`.

> 기존 `LineMetric`, `Metrics`, `AlarmEvent`는 1차 마이그레이션 완료 전까지 **그대로 유지**하거나 optional 필드로 추가해 `DashboardClient`·`LineDetailClient`·차트가 깨지지 않게 한다.

---

## 3. 팀원에게 먼저 맞춰볼 것 (구현 전 체크)

1. **A (심재윤 · 포토 / 화면)**:
   - 화면 구조: 공정별 페이지 `/dashboard/processes/[code]`(`photo`, `etch`, `dep`, `eds`)로 만든다. `code`는 `ProcessCode`를 소문자로 쓴 값이다.
   - `WARNING`(주의) vs `CRITICAL`(이상) 색상 토큰(`globals.css`) 이름 확정
2. **C (김민석 · 증착 / 지표·경보·서버·DB)**:
   - 경보 판정 기준: `LCL/UCL` 이탈 = `WARNING`, `LSL/USL` 이탈 = `CRITICAL` 확정 여부
   - **`src/app/actions/alarm.ts`의 `saveAlarm()`** 허용 `type` 목록 및 `prisma/schema.prisma` 확장 여부 (`process`, `equipmentId`, `parameter`, `level` 등)
   - `src/lib/constants.ts`에 공정별 정상 범위/임계값 표를 한곳에 둘지 여부
3. **D (김민주 · EDS·수율 / 통합·배포)**:
   - PR 머지 전 `data-server` 재배포 타이밍 및 `ALLOWED_ORIGINS` 확인

합의가 끝나면 B(김희수)가 `src/lib/types.ts` → `data-server/simulator.js` → `src/lib/mock.ts` → `src/hooks/useMetrics.ts` 순서로 구현하고 `npm run lint` / `npm run build` 검증 후 PR 올립니다.
