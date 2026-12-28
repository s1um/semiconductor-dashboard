// 캔버스 안에서는 CSS 변수를 쓸 수 없어서 globals.css와 같은 색을 한 번 더 적는다
export const C = {
  panel: "#17263d",
  panel2: "#1f3150",
  line: "#2b3f60",
  ink: "#eef3fa",
  muted: "#a3b2c8",
  brand: "#2ec4a9",
  bar: "#338ced",
  warn: "#ffa42e",
  danger: "#ff8080",
  chipEmpty: "#1f3150",
};

export const FONT = "Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', 'Noto Sans CJK KR', sans-serif";

export const tooltip = {
  backgroundColor: C.panel2,
  borderColor: C.line,
  textStyle: { color: C.ink, fontFamily: FONT, fontSize: 12 },
};

export const valueAxis = {
  axisLabel: { color: C.muted, fontFamily: FONT },
  splitLine: { lineStyle: { color: C.line, opacity: 0.6 } },
};

export const categoryAxis = {
  axisLabel: { color: C.muted, fontFamily: FONT },
  axisLine: { lineStyle: { color: C.line } },
  axisTick: { show: false },
};

export const clockLabel = (ts: number) =>
  new Date(ts).toLocaleTimeString("en-GB", { timeZone: "Asia/Seoul" });
