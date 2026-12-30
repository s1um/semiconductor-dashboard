// 8회차 · 데이터 서버와 맺은 약속 (이벤트 규격)
// 가짜 데이터도 실제 소켓 데이터도 이 모양을 지킨다. 그래서 차트는 출처를 몰라도 된다.

export type LineMetric = {
  id: number;
  name: string;
  yield: number; // 수율 %
  temp: number; // 설비 온도 ℃
};

/** metrics 이벤트 · 1초마다 */
export type Metrics = {
  ts: number;
  lines: LineMetric[];
};

/** alarm 이벤트 · 기준을 넘는 순간 한 번 */
export type AlarmEvent = {
  ts: number;
  lineId: number;
  type: "TEMP_HIGH";
  value: number;
  threshold: number;
  message: string;
};

export type ConnectionStatus = "connecting" | "live" | "mock" | "offline";

/** useMockMetrics와 useMetrics가 똑같이 돌려주는 모양 */
export type MetricsSource = {
  history: Metrics[]; // 최근 60초, 마지막 칸이 현재 값
  alarms: AlarmEvent[]; // 화면을 연 뒤 새로 울린 알람
  status: ConnectionStatus;
  /** PR #5 확정 규격 확장 데이터 (기존 화면은 무시해도 됨) */
  processHistory?: ProcessMetrics[]; // 최근 60초 공정별 측정값
  processReadings?: ParameterReading[]; // 최신 공정별 측정값 스냅샷
  processAlarms?: AlarmEventV2[]; // 공정별 주의/이상 알람 (최신순)
};

// ── PR #5 확정 + 5차시(공정 5·6) 확장 공통 공정 데이터 규격 (담당 B · 김희수) ──

/** PHOTO(포토), ETCH(식각), DEP(증착), IMP(이온주입), METAL(금속 배선), EDS(검사·수율) */
export type ProcessCode = "PHOTO" | "ETCH" | "DEP" | "IMP" | "METAL" | "EDS";
export type ProcessSlug = "photo" | "etch" | "dep" | "imp" | "metal" | "eds";
export type MetricStatus = "NORMAL" | "WARNING" | "CRITICAL"; // 정상 / 주의 / 이상

export type MetricLimits = {
  lcl: number | null; // 관리 하한 (한계가 없으면 null)
  ucl: number | null; // 관리 상한
  lsl: number | null; // 규격 하한
  usl: number | null; // 규격 상한
};

/** 공정별 단일 센서/지표 측정값 (lotId·waferId 처음부터 필수, 한쪽 한계 null 허용) */
export type ParameterReading = {
  timestamp: number; // epoch ms
  lotId: string; // 필수. 예: "L001"
  waferId: string; // 필수. 예: "W05"
  process: ProcessCode;
  stepNo: number;
  lineId: number; // 기존 라인 1~4와 연결
  equipmentId: string; // 예: "ETCH-02"
  parameter: string; // 예: "pressure", "rf_power", "flowcool_pressure"
  value: number;
  unit: string;
  lcl: number | null;
  ucl: number | null;
  lsl: number | null;
  usl: number | null;
  status: MetricStatus;
};

/** process-metrics 이벤트 · 1초마다 */
export type ProcessMetrics = {
  ts: number;
  lotId: string;
  waferId: string;
  readings: ParameterReading[];
};

/** process-alarm 이벤트 · LCL/UCL(주의) 또는 LSL/USL(이상) 이탈·승격 시 한 번 */
export type AlarmEventV2 = {
  ts: number;
  lotId: string;
  waferId: string;
  lineId: number;
  process: ProcessCode;
  stepNo: number;
  equipmentId: string;
  parameter: string;
  level: Exclude<MetricStatus, "NORMAL">;
  type: string; // 예: "ETCH_PRESSURE_HIGH", "ETCH_FLOWCOOL_PRESSURE_LOW"
  value: number;
  threshold: number;
  unit: string;
  message: string;
};

/** EDS 웨이퍼 칩 상태 (WM-811K 호환): 0 칩 없음, 1 정상, 2 불량 (PR #6 src/lib/wafer.ts와 동일) */
export type Die = 0 | 1 | 2;

/** EDS 검사 결과 · 웨이퍼 한 장이 끝날 때 한 번 (수율은 goodDies / totalDies로 계산) */
export type WaferResult = {
  ts: number;
  lotId: string;
  waferId: string;
  lineId: number;
  equipmentId: string;
  totalDies: number;
  goodDies: number;
  bins: { code: string; name: string; count: number }[];
  map: Die[][];
};
