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

// ── PR #5 확정 규격 공정별 시뮬레이터 & 경보 판정 (담당 B · 김희수) ──
// 아래 LCL/UCL/LSL/USL 및 시연 변동폭은 가정값이며, 한쪽 한계만 있는 지표는 없는 쪽을 null로 둔다.
// (웹 쪽 src/lib/mock.ts와 같은 규칙 유지)

const roundTo = (n, digits = 1) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

/**
 * 한계값 기준 등급 판정 (C 문서 경계 규칙 반영).
 * - 유효하지 않은 값은 판정을 보류(null)한다.
 * - 한계값이 null이면 해당 방향 비교를 건너뛴다.
 * - 경계값은 포함한다 (예: value === ucl 은 NORMAL, value === usl 은 WARNING, value > usl 은 CRITICAL).
 */
export function evaluateMetricStatus(value, { lcl, ucl, lsl, usl }) {
  if (!Number.isFinite(value)) return null;
  if ((lsl !== null && value < lsl) || (usl !== null && value > usl)) return "CRITICAL";
  if ((lcl !== null && value < lcl) || (ucl !== null && value > ucl)) return "WARNING";
  return "NORMAL";
}

function getBreachedLimit(value, { lcl, ucl, lsl, usl }) {
  if (lsl !== null && value < lsl) return { dir: "LOW", threshold: lsl };
  if (usl !== null && value > usl) return { dir: "HIGH", threshold: usl };
  if (lcl !== null && value < lcl) return { dir: "LOW", threshold: lcl };
  if (ucl !== null && value > ucl) return { dir: "HIGH", threshold: ucl };
  return null;
}

export const PROCESS_PARAMETER_SPECS = [
  // PHOTO (A 심재윤 문서 · ArF 일반 범위 / 한계값은 가정값)
  { process: "PHOTO", stepNo: 2, lineId: 1, equipmentId: "PHOTO-SCN-01", parameter: "dose", label: "노광량", unit: "mJ/cm²", base: 22.5, noise: 0.4, digits: 1, lcl: 17, ucl: 28, lsl: 15, usl: 30 },
  { process: "PHOTO", stepNo: 2, lineId: 1, equipmentId: "PHOTO-SCN-01", parameter: "focus", label: "초점", unit: "nm", base: 0, noise: 12, digits: 0, lcl: -50, ucl: 50, lsl: -100, usl: 100 },
  { process: "PHOTO", stepNo: 3, lineId: 1, equipmentId: "PHOTO-TRK-01", parameter: "peb_temp", label: "베이크 온도", unit: "℃", base: 100, noise: 0.4, digits: 1, lcl: 93, ucl: 107, lsl: 90, usl: 110 },
  { process: "PHOTO", stepNo: 1, lineId: 1, equipmentId: "PHOTO-TRK-01", parameter: "spin_speed", label: "회전 속도", unit: "rpm", base: 2500, noise: 25, digits: 0, lcl: 1800, ucl: 3200, lsl: 1500, usl: 3500 },
  { process: "PHOTO", stepNo: 4, lineId: 1, equipmentId: "PHOTO-MET-01", parameter: "cd", label: "선폭(CD)", unit: "nm", base: 20, noise: 0.25, digits: 2, lcl: 18.8, ucl: 21.2, lsl: 18, usl: 22 },
  { process: "PHOTO", stepNo: 4, lineId: 1, equipmentId: "PHOTO-MET-01", parameter: "overlay", label: "오버레이", unit: "nm", base: 1.2, noise: 0.12, digits: 2, lcl: null, ucl: 2.0, lsl: null, usl: 2.5 },

  // ETCH (B 김희수 문서 · PR #7 etch 샘플 기준 및 Flowcool 가정값)
  { process: "ETCH", stepNo: 4, lineId: 2, equipmentId: "ETCH-02", parameter: "pressure", label: "챔버 압력", unit: "mTorr", base: 30, noise: 2.5, digits: 1, lcl: 15, ucl: 85, lsl: 5, usl: 100 },
  { process: "ETCH", stepNo: 4, lineId: 2, equipmentId: "ETCH-02", parameter: "rf_power", label: "RF 파워", unit: "W", base: 600, noise: 15, digits: 0, lcl: 150, ucl: 850, lsl: 50, usl: 1000 },
  { process: "ETCH", stepNo: 4, lineId: 2, equipmentId: "ETCH-02", parameter: "temp", label: "척/웨이퍼 온도", unit: "℃", base: 32, noise: 1.2, digits: 1, lcl: 0, ucl: 50, lsl: -10, usl: 60 },
  { process: "ETCH", stepNo: 4, lineId: 2, equipmentId: "ETCH-02", parameter: "flowcool_flow", label: "Flowcool 유량", unit: "sccm", base: 20, noise: 0.5, digits: 1, lcl: 14, ucl: 26, lsl: 10, usl: 30 },
  { process: "ETCH", stepNo: 4, lineId: 2, equipmentId: "ETCH-02", parameter: "flowcool_pressure", label: "Flowcool 압력", unit: "mTorr", base: 15, noise: 0.4, digits: 1, lcl: 11, ucl: 19, lsl: 8, usl: 22 },
  { process: "ETCH", stepNo: 5, lineId: 2, equipmentId: "ETCH-02", parameter: "etch_rate", label: "식각 속도", unit: "nm/min", base: 420, noise: 10, digits: 1, lcl: 360, ucl: 480, lsl: 300, usl: 550 },
  { process: "ETCH", stepNo: 5, lineId: 2, equipmentId: "ETCH-02", parameter: "selectivity", label: "선택비", unit: ":1", base: 18, noise: 0.5, digits: 1, lcl: 12, ucl: null, lsl: 10, usl: null },

  // DEP (C 김민석 문서 SiO2 PECVD 기준표 + feat/process-limits void_count 반영)
  { process: "DEP", stepNo: 6, lineId: 3, equipmentId: "DEP-01", parameter: "temperature", label: "온도", unit: "℃", base: 350, noise: 0.8, digits: 1, lcl: 345, ucl: 355, lsl: 340, usl: 360 },
  { process: "DEP", stepNo: 6, lineId: 3, equipmentId: "DEP-01", parameter: "pressure", label: "압력", unit: "mTorr", base: 1000, noise: 10, digits: 0, lcl: 950, ucl: 1050, lsl: 900, usl: 1100 },
  { process: "DEP", stepNo: 6, lineId: 3, equipmentId: "DEP-01", parameter: "sih4_n2_flow", label: "SiH4/N2 유량", unit: "sccm", base: 425, noise: 4, digits: 1, lcl: 405, ucl: 445, lsl: 385, usl: 465 },
  { process: "DEP", stepNo: 6, lineId: 3, equipmentId: "DEP-01", parameter: "n2o_flow", label: "N2O 유량", unit: "sccm", base: 710, noise: 6, digits: 1, lcl: 675, ucl: 745, lsl: 640, usl: 780 },
  { process: "DEP", stepNo: 6, lineId: 3, equipmentId: "DEP-01", parameter: "rf_power", label: "RF 전력", unit: "W", base: 20, noise: 0.25, digits: 2, lcl: 19, ucl: 21, lsl: 18, usl: 22 },
  { process: "DEP", stepNo: 7, lineId: 3, equipmentId: "DEP-01", parameter: "thickness", label: "평균 막 두께", unit: "nm", base: 100, noise: 0.6, digits: 1, lcl: 97, ucl: 103, lsl: 95, usl: 105 },
  { process: "DEP", stepNo: 7, lineId: 3, equipmentId: "DEP-01", parameter: "non_uniformity", label: "두께 불균일도", unit: "%", base: 1.8, noise: 0.2, digits: 2, lcl: null, ucl: 3, lsl: null, usl: 5 },
  { process: "DEP", stepNo: 7, lineId: 3, equipmentId: "DEP-01", parameter: "void_count", label: "증착 빈틈(Void) 불량", unit: "건", base: 0, noise: 0, digits: 0, lcl: null, ucl: 0, lsl: null, usl: 0 },

  // IMP (5차시 이온주입 · C feat/process-limits 기준 반영, 목표값 대비 편차 %)
  { process: "IMP", stepNo: 8, lineId: 3, equipmentId: "IMP-01", parameter: "dose_error", label: "이온주입량 편차", unit: "%", base: 0, noise: 0.8, digits: 1, lcl: -3, ucl: 3, lsl: -5, usl: 5 },
  { process: "IMP", stepNo: 8, lineId: 3, equipmentId: "IMP-01", parameter: "depth_error", label: "이온주입 깊이 편차", unit: "%", base: 0, noise: 1.2, digits: 1, lcl: -5, ucl: 5, lsl: -10, usl: 10 },

  // METAL (6차시 금속 배선 · C feat/process-limits 기준 반영, 0건 초과 시 CRITICAL)
  { process: "METAL", stepNo: 9, lineId: 3, equipmentId: "METAL-01", parameter: "open_count", label: "배선 끊김(Open) 불량", unit: "건", base: 0, noise: 0, digits: 0, lcl: null, ucl: 0, lsl: null, usl: 0 },
  { process: "METAL", stepNo: 9, lineId: 3, equipmentId: "METAL-01", parameter: "short_count", label: "배선 붙음(Short) 불량", unit: "건", base: 0, noise: 0, digits: 0, lcl: null, ucl: 0, lsl: null, usl: 0 },
  { process: "METAL", stepNo: 9, lineId: 3, equipmentId: "METAL-01", parameter: "void_count", label: "배선 빈틈(Void) 불량", unit: "건", base: 0, noise: 0, digits: 0, lcl: null, ucl: 0, lsl: null, usl: 0 },

  // EDS (D 김민주 문서 기준 · 한쪽 한계 null 반영)
  { process: "EDS", stepNo: 10, lineId: 4, equipmentId: "INSP-01", parameter: "contact_resistance", label: "접촉 저항", unit: "Ω", base: 0.9, noise: 0.08, digits: 2, lcl: null, ucl: 1.6, lsl: null, usl: 2.0 },
  { process: "EDS", stepNo: 10, lineId: 4, equipmentId: "INSP-01", parameter: "touchdown_count", label: "세정 후 접촉 횟수", unit: "회", base: 40, noise: 0, digits: 0, lcl: null, ucl: 80, lsl: null, usl: 100 },
  { process: "EDS", stepNo: 10, lineId: 4, equipmentId: "INSP-01", parameter: "test_temp", label: "검사 온도", unit: "℃", base: 25, noise: 0.5, digits: 1, lcl: 22, ucl: 28, lsl: 20, usl: 30 },
  { process: "EDS", stepNo: 10, lineId: 4, equipmentId: "INSP-01", parameter: "yield", label: "수율", unit: "%", base: 96.8, noise: 0.25, digits: 1, lcl: 95, ucl: null, lsl: 93, usl: null },
];

/**
 * 6공정 가상 측정값 생성기.
 * - 90초 주기 15~39초: ETCH-02 Flowcool 압력 저하·압력/온도 상승 시연
 * - 90초 주기 50~64초: DEP-01 빈틈(Void) · IMP-01 주입량/깊이 편차 · METAL-01 끊김/붙음/빈틈 시연
 */
export function createProcessSimulator() {
  let tick = 0;
  const current = PROCESS_PARAMETER_SPECS.map((s) => s.base);

  return function next() {
    tick += 1;
    const waferIndex = Math.floor((tick - 1) / 30);
    const lotNo = Math.floor(waferIndex / 25) + 1;
    const waferNo = (waferIndex % 25) + 1;
    const lotId = `L${String(lotNo).padStart(3, "0")}`;
    const waferId = `W${String(waferNo).padStart(2, "0")}`;
    const ts = Date.now();

    const phase = tick % 90;
    // PHM 2018 고장 시나리오 시연: 15~39초 구간에 ETCH-02 Flowcool 압력 급락 → 온도·챔버 압력 상승
    const etchAnomaly = phase >= 15 && phase < 40;
    // 공정 5·6 시연: 50~64초 구간에 이온주입 편차·증착 빈틈·금속 배선 불량 발생
    const impAnomaly = phase >= 50 && phase < 65;
    const depVoidAnomaly = phase >= 52 && phase < 58;
    const metalAnomaly = phase >= 56 && phase < 65;

    const readings = PROCESS_PARAMETER_SPECS.map((spec, idx) => {
      let target = spec.base;
      if (spec.process === "ETCH" && etchAnomaly) {
        if (spec.parameter === "flowcool_pressure") target = 6.5; // LSL 8 미만 (CRITICAL)
        if (spec.parameter === "flowcool_flow") target = 12.0; // LCL 14 미만 (WARNING)
        if (spec.parameter === "pressure") target = 108; // USL 100 초과 (CRITICAL)
        if (spec.parameter === "temp") target = 54; // UCL 50 초과 (WARNING)
      }
      if (spec.process === "IMP" && impAnomaly) {
        if (spec.parameter === "dose_error") target = 6.2; // UCL 3 → USL 5 초과 (WARNING→CRITICAL)
        if (spec.parameter === "depth_error") target = 7.2; // UCL 5 초과 (WARNING)
      }

      if (spec.unit === "건") {
        // 불량 건수는 0 이상의 정수만 허용 (C feat/process-limits 검증 규칙 일치)
        let count = 0;
        if (spec.process === "DEP" && spec.parameter === "void_count" && depVoidAnomaly) count = 1;
        if (spec.process === "METAL" && spec.parameter === "open_count" && metalAnomaly) count = 1;
        if (spec.process === "METAL" && spec.parameter === "short_count" && phase >= 60 && phase < 65) count = 1;
        if (spec.process === "METAL" && spec.parameter === "void_count" && phase >= 58 && phase < 63) count = 2;
        current[idx] = count;
      } else if (spec.process === "EDS" && spec.parameter === "touchdown_count") {
        current[idx] = ((tick - 1) % 90) + 1; // 1~90회까지 증가 후 세정 리셋
      } else {
        const nextVal = current[idx] + (target - current[idx]) * 0.2 + (Math.random() - 0.5) * spec.noise;
        current[idx] = spec.parameter === "overlay" || spec.parameter === "non_uniformity" || spec.parameter === "contact_resistance" || spec.parameter === "flowcool_pressure" || spec.parameter === "flowcool_flow"
          ? Math.max(0, nextVal)
          : spec.parameter === "yield"
            ? clamp(nextVal, 85, 99.9)
            : spec.process === "IMP"
              ? Math.max(-100, nextVal)
              : nextVal;
      }

      const value = roundTo(current[idx], spec.digits);
      const limits = { lcl: spec.lcl, ucl: spec.ucl, lsl: spec.lsl, usl: spec.usl };
      const status = evaluateMetricStatus(value, limits) ?? "NORMAL";

      return {
        timestamp: ts,
        lotId,
        waferId,
        process: spec.process,
        stepNo: spec.stepNo,
        lineId: spec.lineId,
        equipmentId: spec.equipmentId,
        parameter: spec.parameter,
        value,
        unit: spec.unit,
        ...limits,
        status,
      };
    });

    return { ts, lotId, waferId, readings };
  };
}

/**
 * 공정별 알람 감지기.
 * - 정상 → 주의/이상 진입, 또는 주의 → 이상 승격 시에만 한 번씩 알람을 만든다.
 * - 정상으로 돌아와야 다시 울릴 준비가 된다.
 */
export function createProcessAlarmDetector() {
  const activeLevel = new Map(); // key: `${equipmentId}:${parameter}` -> "WARNING" | "CRITICAL"

  return function detect({ ts, readings }) {
    const alarms = [];
    for (const r of readings) {
      const key = `${r.equipmentId}:${r.parameter}`;
      const prev = activeLevel.get(key);

      if (r.status === "NORMAL") {
        activeLevel.delete(key);
        continue;
      }

      const shouldEmit = !prev || (prev === "WARNING" && r.status === "CRITICAL");
      if (!shouldEmit) continue;

      activeLevel.set(key, r.status);
      const breached = getBreachedLimit(r.value, r);
      const dir = breached?.dir ?? "HIGH";
      const threshold = breached?.threshold ?? r.value;
      const spec = PROCESS_PARAMETER_SPECS.find(
        (s) => s.process === r.process && s.equipmentId === r.equipmentId && s.parameter === r.parameter,
      );
      const label = spec?.label ?? r.parameter;
      const kindText = r.status === "CRITICAL" ? "규격" : "관리";
      const dirText = dir === "LOW" ? "하한 미만" : "상한 초과";

      alarms.push({
        ts,
        lotId: r.lotId,
        waferId: r.waferId,
        lineId: r.lineId,
        process: r.process,
        stepNo: r.stepNo,
        equipmentId: r.equipmentId,
        parameter: r.parameter,
        level: r.status,
        type: `${r.process}_${r.parameter.toUpperCase()}_${dir}`,
        value: r.value,
        threshold,
        unit: r.unit,
        message: `[${r.equipmentId}] ${label} ${kindText} ${dirText} (${r.value}${r.unit})`,
      });
    }
    return alarms;
  };
}
