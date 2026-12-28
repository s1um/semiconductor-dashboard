import { summarizeWafer, type Wafer } from "@/lib/wafer";
import { WaferMap } from "./charts/WaferMap";
import { Panel } from "./Panel";

const percent = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : "–");

export function WaferPanel({ wafer, note }: { wafer: Wafer; note?: string }) {
  const { total, good, bad, zones, yield: yieldRate } = summarizeWafer(wafer.map);
  const name = `${wafer.lotId} · ${wafer.waferId}`;
  const yieldText = yieldRate === null ? "–" : `${yieldRate.toFixed(1)}%`;

  return (
    <Panel title={`웨이퍼 맵 ${name}`} note={note}>
      <div className="mt-4 grid items-center gap-6 md:grid-cols-2">
        <div className="mx-auto w-full max-w-md">
          <WaferMap map={wafer.map} bins={wafer.bins} label={`${name} 웨이퍼 맵. 수율 ${yieldText}, 칩 ${total}개 중 불량 ${bad}개`} />
          <ul className="mt-3 flex justify-center gap-5 text-xs text-muted">
            <li className="flex items-center gap-2"><span className="size-3 rounded-sm bg-die" />정상</li>
            <li className="flex items-center gap-2"><span className="size-3 rounded-sm bg-danger" />불량</li>
          </ul>
        </div>

        <div>
          <p className="text-sm text-muted">수율</p>
          <p className="mt-1 text-3xl font-bold">{yieldText}</p>
          <p className="mt-1 text-xs text-muted">
            전체 {total}개 중 정상 {good}개, 불량 {bad}개 · 검사 설비 {wafer.equipmentId}
          </p>

          <table className="mt-5 w-full text-sm">
            <caption className="pb-2 text-left text-xs text-muted">위치별 불량</caption>
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="pb-2 font-normal">위치</th>
                <th className="pb-2 text-right font-normal">불량 / 전체</th>
                <th className="pb-2 text-right font-normal">불량률</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {zones.map((zone) => (
                <tr key={zone.name} className="border-t border-line">
                  <td className="py-2">{zone.name}</td>
                  <td className="text-right">{zone.bad} / {zone.total}</td>
                  <td className="text-right">{percent(zone.bad, zone.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Panel>
  );
}
