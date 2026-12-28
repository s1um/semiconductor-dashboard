// EDS · 웨이퍼 맵. 공개 데이터 WM-811K와 같은 숫자로 칩을 표시한다.

/** 0 칩 없음, 1 정상, 2 불량 */
export type Die = 0 | 1 | 2;

/** 불량 유형(bin). 이름과 번호는 시연용 가정값이다. */
export const BINS = [
  { code: "BIN3", name: "단락" },
  { code: "BIN4", name: "단선" },
  { code: "BIN5", name: "누설 전류" },
  { code: "BIN7", name: "동작 불량" },
] as const;

export type BinCode = (typeof BINS)[number]["code"];

export const binName = (code: BinCode | null | undefined) => BINS.find((b) => b.code === code)?.name ?? "미분류";

export type Wafer = {
  lotId: string;
  waferId: string;
  equipmentId: string;
  map: Die[][]; // map[행][열], 0행이 맨 위
  bins: (BinCode | null)[][]; // map과 같은 자리, 불량 칩에만 값이 있다
};

const ZONES = [
  { name: "중앙", until: 0.4 },
  { name: "중간", until: 0.8 },
  { name: "가장자리", until: Infinity },
];

/** 웨이퍼 중심이 0, 가장자리가 1인 거리 */
function distance(row: number, col: number, size: number) {
  const center = (size - 1) / 2;
  return Math.hypot(row - center, col - center) / (size / 2);
}

/** 수율과 위치별 불량률. 개수를 따로 받지 않고 맵에서 세기 때문에 그림과 숫자가 어긋나지 않는다. */
export function summarizeWafer(map: Die[][]) {
  const zones = ZONES.map(({ name }) => ({ name, total: 0, bad: 0 }));

  map.forEach((cells, row) =>
    cells.forEach((die, col) => {
      if (die === 0) return;
      const d = distance(row, col, map.length);
      const zone = zones[ZONES.findIndex((z) => d < z.until)];
      zone.total += 1;
      if (die === 2) zone.bad += 1;
    }),
  );

  const total = zones.reduce((sum, z) => sum + z.total, 0);
  const bad = zones.reduce((sum, z) => sum + z.bad, 0);
  return { total, bad, good: total - bad, yield: total ? ((total - bad) / total) * 100 : null, zones };
}

/** 불량 유형별 칩 수, 많은 순. 유형이 없는 불량도 "미분류"로 세서 합계가 맵의 불량 수와 같다. */
export function countBins({ map, bins }: Pick<Wafer, "map" | "bins">) {
  const counts = new Map<string, number>();
  map.forEach((cells, row) =>
    cells.forEach((die, col) => {
      if (die !== 2) return;
      const name = binName(bins[row]?.[col]);
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }),
  );
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

/** 칸마다 정해진 0~1 값. 난수를 쓰면 서버와 브라우저가 서로 다른 그림을 그린다. */
function noise(row: number, col: number) {
  const n = Math.sin(row * 127.1 + col * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

const SIZE = 25;

const SAMPLE_MAP = Array.from({ length: SIZE }, (_, row) =>
  Array.from({ length: SIZE }, (_, col): Die => {
    const d = distance(row, col, SIZE);
    if (d > 1) return 0;
    return noise(row, col) < (d > 0.88 ? 0.45 : 0.02) ? 2 : 1;
  }),
);

/** 누설 전류가 가장 많도록 정한 예시 비율 */
function sampleBin(row: number, col: number): BinCode {
  const n = noise(col + 50, row + 50);
  if (n < 0.5) return "BIN5";
  if (n < 0.75) return "BIN4";
  if (n < 0.92) return "BIN3";
  return "BIN7";
}

/** 예시 웨이퍼 · 가장자리에 불량이 몰린 Edge-Ring 패턴. 실제 측정값이 아니다. */
export const SAMPLE_WAFER: Wafer = {
  lotId: "L001",
  waferId: "W05",
  equipmentId: "INSP-01",
  map: SAMPLE_MAP,
  bins: SAMPLE_MAP.map((cells, row) => cells.map((die, col) => (die === 2 ? sampleBin(row, col) : null))),
};
