// ==========================================
// 담당 C - 김민석
// 공정별 한계값 및 경보 판정
// ==========================================

// 공정 종류
export type ProcessCode =
  | "PHOTO"
  | "ETCH"
  | "DEP"
  | "IMP"
  | "METAL"
  | "EDS";

// 경보 상태
export type MetricStatus =
  | "NORMAL"
  | "WARNING"
  | "CRITICAL";

// 공정별 한계값 자료형
export type Limits = {
  lcl: number | null; // 관리 하한
  ucl: number | null; // 관리 상한
  lsl: number | null; // 허용 하한
  usl: number | null; // 허용 상한
};

// 단위를 포함한 한계값
export type MetricLimit = Limits & {
  unit: string;
};

// ==========================================
// 1. 공정별 한계값 설정
// ==========================================

// null은 해당 방향의 한계값이 없다는 의미
// 0은 실제 한계값으로 사용
// 아래 수치는 프로젝트 시연용 기준

export const PROCESS_LIMITS: Record<
  ProcessCode,
  Record<string, MetricLimit>
> = {

  // 포토 공정
  // 담당자 기준 확인 후 추가
  PHOTO: {},

  // 식각 공정
  // 담당자 기준 확인 후 추가
  ETCH: {},

  // ========================================
  // 증착 공정 (Deposition)
  // SiO2 PECVD 기준
  // ========================================

  DEP: {

    // 챔버 온도
    temperature: {
      unit: "°C",
      lcl: 345,
      ucl: 355,
      lsl: 340,
      usl: 360,
    },

    // 챔버 압력
    pressure: {
      unit: "mTorr",
      lcl: 950,
      ucl: 1050,
      lsl: 900,
      usl: 1100,
    },

    // SiH4/N2 혼합가스 유량
    sih4_n2_flow: {
      unit: "sccm",
      lcl: 405,
      ucl: 445,
      lsl: 385,
      usl: 465,
    },

    // N2O 가스 유량
    n2o_flow: {
      unit: "sccm",
      lcl: 675,
      ucl: 745,
      lsl: 640,
      usl: 780,
    },

    // RF 전력
    rf_power: {
      unit: "W",
      lcl: 19,
      ucl: 21,
      lsl: 18,
      usl: 22,
    },

    // 평균 막 두께
    thickness: {
      unit: "nm",
      lcl: 97,
      ucl: 103,
      lsl: 95,
      usl: 105,
    },

    // 두께 불균일도
    // 상한값만 적용
    non_uniformity: {
      unit: "%",
      lcl: null,
      ucl: 3,
      lsl: null,
      usl: 5,
    },

    // 증착 빈틈 불량
    void_count: {
      unit: "건",
      lcl: null,
      ucl: 0,
      lsl: null,
      usl: 0,
    },
  },

  // ========================================
  // 이온주입 공정 (Ion Implantation)
  // 목표값 대비 편차 기준
  // ========================================

  IMP: {

    // 이온주입량 편차
    dose_error: {
      unit: "%",
      lcl: -3,
      ucl: 3,
      lsl: -5,
      usl: 5,
    },

    // 이온주입 깊이 편차
    depth_error: {
      unit: "%",
      lcl: -5,
      ucl: 5,
      lsl: -10,
      usl: 10,
    },
  },

  // ========================================
  // 금속 배선 공정 (Metallization)
  // ========================================

  METAL: {

    // 끊김 불량 (Open)
    open_count: {
      unit: "건",
      lcl: null,
      ucl: 0,
      lsl: null,
      usl: 0,
    },

    // 붙음 불량 (Short)
    short_count: {
      unit: "건",
      lcl: null,
      ucl: 0,
      lsl: null,
      usl: 0,
    },

    // 빈틈 불량 (Void)
    void_count: {
      unit: "건",
      lcl: null,
      ucl: 0,
      lsl: null,
      usl: 0,
    },
  },

  // EDS 공정
  // 담당자 기준 확인 후 추가
  EDS: {},
};

// ==========================================
// 2. 정상 / 주의 / 이상 판정 함수
// ==========================================

export function getMetricStatus(
  value: number | null | undefined,
  limits: Limits | null | undefined
): MetricStatus | null {

  // 측정값이 없거나 잘못된 경우 판정 보류
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !limits
  ) {
    return null;
  }

  const { lcl, ucl, lsl, usl } = limits;

  // null인 한계값 제외
  const bounds = [lsl, lcl, ucl, usl].filter(
    (n): n is number => n !== null
  );

  // 모든 한계값이 없는 경우 판정 보류
  if (bounds.length === 0) {
    return null;
  }

  // 한계값 순서 및 유효성 검사
  for (let i = 0; i < bounds.length; i++) {
    if (
      !Number.isFinite(bounds[i]) ||
      (i > 0 && bounds[i] < bounds[i - 1])
    ) {
      return null;
    }
  }

  // 허용 범위 이탈 시 이상
  if (
    (lsl !== null && value < lsl) ||
    (usl !== null && value > usl)
  ) {
    return "CRITICAL";
  }

  // 관리 범위 이탈 시 주의
  if (
    (lcl !== null && value < lcl) ||
    (ucl !== null && value > ucl)
  ) {
    return "WARNING";
  }

  // 관리 범위 안에 있으면 정상
  return "NORMAL";
}

// ==========================================
// 3. 평균 막 두께 및 불균일도 계산
// ==========================================

export function filmMetrics(
  points: readonly number[]
) {

  // 측정값 유효성 검사
  if (
    points.length === 0 ||
    points.some(
      (value) =>
        !Number.isFinite(value) || value < 0
    )
  ) {
    return null;
  }

  // 평균 막 두께 계산
  const thickness =
    points.reduce(
      (sum, value) => sum + value,
      0
    ) / points.length;

  if (!Number.isFinite(thickness)) {
    return null;
  }

  // 최댓값과 최솟값 계산
  const max = points.reduce(
    (a, b) => Math.max(a, b)
  );

  const min = points.reduce(
    (a, b) => Math.min(a, b)
  );

  // 불균일도 계산
  // (최댓값 - 최솟값) / (2 × 평균) × 100
  const non_uniformity =
    points.length > 1 && thickness > 0
      ? ((max - min) / (2 * thickness)) * 100
      : null;

  return {
    thickness,
    non_uniformity,
  };
}

// ==========================================
// 4. 이온주입 목표값 대비 편차 계산
// ==========================================

export function targetErrorPercent(
  actual: number,
  target: number
): number | null {

  // 측정값 및 목표값 유효성 검사
  if (
    !Number.isFinite(actual) ||
    !Number.isFinite(target) ||
    target <= 0 ||
    actual < 0
  ) {
    return null;
  }

  // 편차율 계산
  // (측정값 - 목표값) / 목표값 × 100
  const error =
    ((actual - target) * 100) / target;

  return Number.isFinite(error)
    ? error
    : null;
}

// ==========================================
// 5. 공정별 통합 경보 판정 함수
// ==========================================

export function evaluateMetric(
  process: string,
  parameter: string,
  value: number | null | undefined,
  unit: string
): MetricStatus | null {

  // 등록되지 않은 공정 확인
  if (!Object.hasOwn(PROCESS_LIMITS, process)) {
    return null;
  }

  const table =
    PROCESS_LIMITS[process as ProcessCode];

  // 등록되지 않은 변수 확인
  if (
    !Object.hasOwn(table, parameter) ||
    typeof value !== "number"
  ) {
    return null;
  }

  const limits = table[parameter];

  // 단위가 일치하지 않으면 판정 보류
  if (unit !== limits.unit) {
    return null;
  }

  // 불량 건수는 0 이상의 정수만 허용
  if (
    unit === "건" &&
    (!Number.isSafeInteger(value) || value < 0)
  ) {
    return null;
  }

  // 온도를 제외한 증착 측정값 음수 방지
  if (
    process === "DEP" &&
    parameter !== "temperature" &&
    value < 0
  ) {
    return null;
  }

  // 이온주입 편차율 유효성 검사
  if (process === "IMP" && value < -100) {
    return null;
  }

  // 최종 경보 판정
  return getMetricStatus(value, limits);
}