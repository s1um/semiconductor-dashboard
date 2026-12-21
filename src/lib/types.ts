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
};
