import { LINES, TEMP_LIMIT, TEMP_RESET } from "./constants";
import type { AlarmEvent, Metrics } from "./types";

// 7회차 · 가짜 공정 데이터. data-server/simulator.js와 같은 규칙으로 움직인다.

const round = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function createSimulator() {
  let tick = 0;
  const state = LINES.map((line, i) => ({
    ...line,
    yield: 97.6 - i * 0.6,
    temp: 73 + i,
    baseYield: 97.6 - i * 0.6,
    baseTemp: 73 + i,
  }));

  return function next(): Metrics {
    tick += 1;
    // 90초 주기로 라인 3이 15초쯤부터 25초 동안 과열된다 (알람 시연용)
    const phase = tick % 90;
    const overheating = phase >= 15 && phase < 40;

    for (const line of state) {
      const hot = overheating && line.id === 3;
      const targetTemp = hot ? 83 : line.baseTemp;
      const targetYield = hot ? line.baseYield - 1.8 : line.baseYield;
      line.temp += (targetTemp - line.temp) * 0.15 + (Math.random() - 0.5) * 0.8;
      line.yield += (targetYield - line.yield) * 0.12 + (Math.random() - 0.5) * 0.35;
      line.yield = clamp(line.yield, 90, 99.9);
    }

    return {
      ts: Date.now(),
      lines: state.map(({ id, name, yield: y, temp }) => ({
        id,
        name,
        yield: round(y),
        temp: round(temp),
      })),
    };
  };
}

/** 기준을 넘는 순간에만 알람을 만든다. 넘은 채로 있는 동안에는 다시 울리지 않는다. */
export function createAlarmDetector() {
  const ringing = new Set<number>();

  return function detect({ ts, lines }: Metrics): AlarmEvent[] {
    const alarms: AlarmEvent[] = [];
    for (const line of lines) {
      if (line.temp > TEMP_LIMIT && !ringing.has(line.id)) {
        ringing.add(line.id);
        alarms.push({
          ts,
          lineId: line.id,
          type: "TEMP_HIGH",
          value: line.temp,
          threshold: TEMP_LIMIT,
          message: `${line.name} 온도 초과`,
        });
      } else if (line.temp < TEMP_RESET) {
        ringing.delete(line.id);
      }
    }
    return alarms;
  };
}

/** 불량 원인별 건수. 소켓 규격에 없는 값이라 예시 데이터로 고정해 두었다. */
export const DEFECT_CAUSES = [
  { name: "파티클", count: 42 },
  { name: "패턴 결함", count: 27 },
  { name: "막 두께", count: 15 },
  { name: "스크래치", count: 9 },
  { name: "정렬 오차", count: 5 },
  { name: "기타", count: 2 },
];
