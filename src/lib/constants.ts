export const LINES = [
  { id: 1, name: "라인 1" },
  { id: 2, name: "라인 2" },
  { id: 3, name: "라인 3" },
  { id: 4, name: "라인 4" },
] as const;

/** 80℃를 넘는 순간 알람, 78℃ 아래로 내려가야 다시 울릴 준비가 된다 */
export const TEMP_LIMIT = 80;
export const TEMP_RESET = 78;

/** 차트에 남겨 두는 기간(초) */
export const HISTORY_SIZE = 60;

/** 라인마다 고정된 색. 라인을 골라도 색은 바뀌지 않는다. */
export const LINE_COLORS: Record<number, string> = {
  1: "#00a888",
  2: "#338ced",
  3: "#e24d8b",
  4: "#9887ef",
};

export const EQUIPMENT_TYPES = ["노광", "식각", "증착", "세정", "이온주입", "검사"] as const;
