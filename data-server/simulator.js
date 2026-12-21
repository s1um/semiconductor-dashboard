// 장비 대신 가상 데이터를 만든다. 웹 쪽 src/lib/mock.ts와 같은 규칙이다.
// 실제 장비를 연결할 때는 이 파일만 바꾸면 된다. 돌려주는 모양만 지킬 것.

const TEMP_LIMIT = 80;
const TEMP_RESET = 78;

const round = (n) => Math.round(n * 10) / 10;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function createSimulator() {
  let tick = 0;
  const state = [1, 2, 3, 4].map((id, i) => ({
    id,
    name: `라인 ${id}`,
    yield: 97.6 - i * 0.6,
    temp: 73 + i,
    baseYield: 97.6 - i * 0.6,
    baseTemp: 73 + i,
  }));

  return function next() {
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
      lines: state.map((l) => ({ id: l.id, name: l.name, yield: round(l.yield), temp: round(l.temp) })),
    };
  };
}

export function createAlarmDetector() {
  const ringing = new Set();

  return function detect({ ts, lines }) {
    const alarms = [];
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
