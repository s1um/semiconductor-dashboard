"use client";

import { useEffect } from "react";
import { TEMP_LIMIT } from "@/lib/constants";
import { useLineStore } from "@/store/useLineStore";
import { AlarmList } from "./AlarmList";
import { TrendChart } from "./charts/TrendChart";
import { KpiCard } from "./KpiCard";
import { useLiveMetrics } from "./MetricsProvider";
import { Panel } from "./Panel";

export function LineDetailClient({ lineId, children }: { lineId: number; children: React.ReactNode }) {
  const { history, alarms } = useLiveMetrics();
  const selectLine = useLineStore((s) => s.selectLine);

  // 주소를 직접 입력해 들어와도 선택된 라인이 맞도록 한다
  useEffect(() => selectLine(lineId), [lineId, selectLine]);

  const line = history.at(-1)?.lines.find((l) => l.id === lineId);
  const lineAlarms = alarms.filter((a) => a.lineId === lineId);
  const hot = (line?.temp ?? 0) > TEMP_LIMIT;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard title="수율" value={line ? `${line.yield.toFixed(1)}%` : "–"} tone="good" />
        <KpiCard
          title="설비 온도"
          value={line ? `${line.temp.toFixed(1)}℃` : "–"}
          note={hot ? `⚠ 기준 ${TEMP_LIMIT}℃ 초과` : `기준 ${TEMP_LIMIT}℃ 이내`}
          tone={hot ? "warn" : "plain"}
        />
        <KpiCard title="오늘 알람" value={`${lineAlarms.length}건`} tone={lineAlarms.length ? "warn" : "plain"} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="수율" note="최근 60초">
          <TrendChart history={history} field="yield" only={lineId} />
        </Panel>
        <Panel title="설비 온도" note="최근 60초">
          <TrendChart history={history} field="temp" only={lineId} limit={TEMP_LIMIT} />
        </Panel>
        {children}
        <Panel title="오늘 알람 기록">
          <AlarmList alarms={lineAlarms} />
        </Panel>
      </div>
    </div>
  );
}
