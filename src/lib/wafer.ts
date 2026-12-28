// EDS · 웨이퍼 맵. 공개 데이터 WM-811K와 같은 숫자로 칩을 표시한다.

/** 0 칩 없음, 1 정상, 2 불량 */
export type Die = 0 | 1 | 2;

export type Wafer = {
  lotId: string;
  waferId: string;
  equipmentId: string;
  map: Die[][]; // map[행][열], 0행이 맨 위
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

/** 칸마다 정해진 0~1 값. 난수를 쓰면 서버와 브라우저가 서로 다른 그림을 그린다. */
function noise(row: number, col: number) {
  const n = Math.sin(row * 127.1 + col * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

const SIZE = 25;

/** 예시 웨이퍼 · 가장자리에 불량이 몰린 Edge-Ring 패턴. 실제 측정값이 아니다. */
export const SAMPLE_WAFER: Wafer = {
  lotId: "L001",
  waferId: "W05",
  equipmentId: "INSP-01",
  map: Array.from({ length: SIZE }, (_, row) =>
    Array.from({ length: SIZE }, (_, col): Die => {
      const d = distance(row, col, SIZE);
      if (d > 1) return 0;
      return noise(row, col) < (d > 0.88 ? 0.45 : 0.02) ? 2 : 1;
    }),
  ),
};
