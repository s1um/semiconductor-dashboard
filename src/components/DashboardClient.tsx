"use client";

import { HISTORY_SIZE, LINES, TEMP_LIMIT } from "@/lib/constants";
import { useLineStore } from "@/store/useLineStore";
import { AlarmList } from "./AlarmList";
import { DefectPareto } from "./charts/DefectPareto";
import { OperationGauge } from "./charts/OperationGauge";
import { TempBarChart } from "./charts/TempBarChart";
import { TrendChart } from "./charts/TrendChart";
import { KpiCard } from "./KpiCard";
import { LiveLines } from "./LiveLines";
import { useLiveMetrics } from "./MetricsProvider";
import { Panel } from "./Panel";

export function DashboardClient() {
  const { history, alarms, status } = useLiveMetrics();
  const { selectedLine, selectLine } = useLineStore();

  const lines = history.at(-1)?.lines ?? [];
  const inScope = (id: number) => selectedLine === null || id === selectedLine;
  const scoped = lines.filter((l) => inScope(l.id));
  const scopedAlarms = alarms.filter((a) => inScope(a.lineId));
  const hot = scoped.filter((l) => l.temp > TEMP_LIMIT);

  const average = scoped.length ? scoped.reduce((sum, l) => sum + l.yield, 0) / scoped.length : null;
  // 최근 60초 동안 기준 온도 안에서 돌아간 비율
  const samples = history.flatMap((m) => m.lines.filter((l) => inScope(l.id)));
  const operation = samples.length
    ? Math.round((samples.filter((l) => l.temp <= TEMP_LIMIT).length / samples.length) * 1000) / 10
    : 0;

  const scopeName = selectedLine === null ? "전체 라인" : `라인 ${selectedLine}`;
  const options = [{ id: null, name: "전체" }, ...LINES];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1" role="group" aria-label="라인 선택">
        {options.map((o) => (
          <button
            key={o.name}
            onClick={() => selectLine(o.id)}
            aria-pressed={selectedLine === o.id}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-sm ${
              selectedLine === o.id ? "bg-brand font-semibold text-bg" : "bg-panel text-muted hover:text-ink"
            }`}
          >
            {o.name}
          </button>
        ))}
      </div>

      {status === "offline" && (
        <p role="alert" className="rounded-md bg-panel px-4 py-3 text-sm text-warn">
          ⚠ 데이터 서버에 연결하지 못했어요. 화면의 값은 마지막으로 받은 값이에요.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={selectedLine === null ? "평균 수율" : "수율"}
          value={average === null ? "–" : `${average.toFixed(1)}%`}
          note={scopeName}
          tone="good"
        />
        <KpiCard title="가동 라인" value={`${lines.length} / ${LINES.length}`} note="데이터가 들어오는 라인" />
        <KpiCard
          title="오늘 알람"
          value={`${scopedAlarms.length}건`}
          note={hot.length ? `⚠ ${hot.map((l) => l.name).join(", ")} 과열 중` : "지금은 모두 기준 이내"}
          tone={scopedAlarms.length ? "warn" : "plain"}
        />
        <Panel title="가동률" note={`최근 ${HISTORY_SIZE}초, ${TEMP_LIMIT}℃ 이내`}>
          <OperationGauge value={operation} />
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="라인별 수율" note={`최근 ${HISTORY_SIZE}초`} className="xl:col-span-2">
          <TrendChart history={history} field="yield" selected={selectedLine} className="h-72" />
        </Panel>
        <Panel title="설비 온도" note="현재">
          <TempBarChart lines={lines} selected={selectedLine} />
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="불량 원인" note="예시 데이터">
          <DefectPareto />
        </Panel>
        <Panel title="라인 현황" note="현재">
          <LiveLines lines={lines} selected={selectedLine} />
        </Panel>
        <Panel title="오늘 알람 기록" note={scopeName}>
          <AlarmList alarms={scopedAlarms} />
        </Panel>
      </div>
    </div>
  );
}
