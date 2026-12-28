import { countBins, type Wafer } from "@/lib/wafer";
import { DefectPareto } from "./charts/DefectPareto";
import { Panel } from "./Panel";

export function DefectBinPanel({ wafer, note }: { wafer: Wafer; note?: string }) {
  const bins = countBins(wafer);
  const total = bins.reduce((sum, b) => sum + b.count, 0);

  return (
    <Panel title="불량 유형" note={note}>
      {total === 0 ? (
        <p className="mt-3 text-sm text-muted">불량 칩이 없어요.</p>
      ) : (
        <div className="mt-4 grid items-center gap-6 md:grid-cols-2">
          <DefectPareto
            causes={bins}
            label={`불량 유형 파레토 차트. ${bins.map((b) => `${b.name} ${b.count}개`).join(", ")}`}
          />
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="pb-2 font-normal">유형</th>
                <th className="pb-2 text-right font-normal">칩 수</th>
                <th className="pb-2 text-right font-normal">비중</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {bins.map((bin) => (
                <tr key={bin.name} className="border-t border-line">
                  <td className="py-2">{bin.name}</td>
                  <td className="text-right">{bin.count}</td>
                  <td className="text-right">{((bin.count / total) * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
