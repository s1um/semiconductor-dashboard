import Link from "next/link";
import { LINE_COLORS, TEMP_LIMIT } from "@/lib/constants";
import type { LineMetric } from "@/lib/types";

export function LiveLines({ lines, selected }: { lines: LineMetric[]; selected: number | null }) {
  return (
    <table className="mt-3 w-full text-sm">
      <thead className="text-left text-xs text-muted">
        <tr>
          <th className="pb-2 font-normal">라인</th>
          <th className="pb-2 text-right font-normal">수율</th>
          <th className="pb-2 text-right font-normal">온도</th>
          <th className="pb-2 text-right font-normal">상태</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => {
          const hot = line.temp > TEMP_LIMIT;
          const dimmed = selected !== null && selected !== line.id;
          return (
            <tr key={line.id} className={`border-t border-line ${dimmed ? "opacity-50" : ""}`}>
              <td className="py-2.5">
                <Link href={`/dashboard/lines/${line.id}`} className="flex items-center gap-2 hover:underline">
                  <span className="size-2.5 rounded-sm" style={{ background: LINE_COLORS[line.id] }} />
                  {line.name}
                </Link>
              </td>
              <td className="text-right tabular-nums">{line.yield.toFixed(1)}%</td>
              <td className={`text-right tabular-nums ${hot ? "text-warn" : ""}`}>{line.temp.toFixed(1)}℃</td>
              <td className={`text-right ${hot ? "text-warn" : "text-muted"}`}>{hot ? "⚠ 과열" : "정상"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
