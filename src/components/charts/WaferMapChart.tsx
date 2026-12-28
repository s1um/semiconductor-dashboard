/**
 * EDS 웨이퍼 맵 (WM-811K 규격: 0 칩 없음, 1 정상, 2 불량).
 * 외부 라이브러리 없이 globals.css의 chip-empty/chip-pass/chip-fail 토큰으로 표시한다.
 */
export function WaferMapChart({
  map,
  lotId,
  waferId,
  patternLabel,
}: {
  map: number[][];
  lotId: string;
  waferId: string;
  patternLabel: string;
}) {
  const cols = map[0]?.length ?? 1;
  let good = 0;
  let fail = 0;
  for (const row of map) {
    for (const cell of row) {
      if (cell === 1) good += 1;
      if (cell === 2) fail += 1;
    }
  }
  const total = good + fail;
  const yieldRate = total ? ((good / total) * 100).toFixed(1) : "0.0";

  return (
    <div className="mt-3 flex flex-col items-center gap-3">
      <div
        role="img"
        aria-label={`${lotId} ${waferId} 웨이퍼 맵 (${patternLabel}, 양품 ${good}개, 불량 ${fail}개)`}
        className="grid w-full max-w-[320px] gap-1 rounded-full border border-line bg-panel-2 p-4"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {map.flatMap((row, r) =>
          row.map((cell, c) => {
            const colorClass =
              cell === 1 ? "bg-chip-pass" : cell === 2 ? "bg-chip-fail" : "bg-transparent";
            const title = cell === 1 ? "정상" : cell === 2 ? "불량" : "칩 없음";
            return (
              <span
                key={`${r}-${c}`}
                title={`${r + 1},${c + 1} · ${title}`}
                className={`aspect-square rounded-[2px] ${colorClass}`}
              />
            );
          }),
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-chip-pass" /> 정상 ({good})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-chip-fail" /> 불량 ({fail})
        </span>
        <span className="text-ink">
          수율 {yieldRate}% · {patternLabel}
        </span>
      </div>
    </div>
  );
}
