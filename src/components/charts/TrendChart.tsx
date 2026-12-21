"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { HISTORY_SIZE, LINE_COLORS, LINES } from "@/lib/constants";
import type { Metrics } from "@/lib/types";
import { EChart } from "./EChart";
import { C, categoryAxis, clockLabel, FONT, tooltip, valueAxis } from "./theme";

/** 선 그래프 · 시간에 따라 어떻게 변하나? */
export function TrendChart({
  history,
  field,
  selected = null,
  only,
  limit,
  className,
}: {
  history: Metrics[];
  field: "yield" | "temp";
  selected?: number | null; // 이 라인만 진하게
  only?: number; // 이 라인만 그리기
  limit?: number; // 기준선
  className?: string;
}) {
  const option = useMemo<EChartsOption>(() => {
    const unit = field === "yield" ? "%" : "℃";
    const lines = LINES.filter((l) => only === undefined || l.id === only);
    const end = history.at(-1)?.ts ?? 0;

    return {
      animation: false,
      grid: { left: 44, right: only ? 16 : 56, top: only ? 16 : 40, bottom: 28 },
      legend: only
        ? undefined
        : { top: 4, left: 0, icon: "roundRect", itemWidth: 12, itemHeight: 4, selectedMode: false, textStyle: { color: C.muted, fontFamily: FONT } },
      tooltip: {
        ...tooltip,
        trigger: "axis",
        valueFormatter: (v) => `${Number(v).toFixed(1)}${unit}`,
        axisPointer: { type: "line", lineStyle: { color: C.muted }, label: { formatter: ({ value }) => clockLabel(Number(value)) } },
      },
      xAxis: {
        type: "time",
        min: end - (HISTORY_SIZE - 1) * 1000,
        max: end,
        ...categoryAxis,
        axisLabel: { ...categoryAxis.axisLabel, formatter: (v: number) => clockLabel(v), hideOverlap: true },
        splitNumber: 4,
      },
      yAxis: {
        type: "value",
        min: field === "yield" ? 92 : 65,
        max: field === "yield" ? 100 : 90,
        ...valueAxis,
        axisLabel: { ...valueAxis.axisLabel, formatter: `{value}${unit}` },
      },
      series: lines.map((line) => {
        const dimmed = selected !== null && selected !== line.id;
        return {
          id: String(line.id),
          name: line.name,
          type: "line",
          showSymbol: false,
          color: LINE_COLORS[line.id],
          lineStyle: { width: 2, opacity: dimmed ? 0.25 : 1 },
          z: dimmed ? 1 : 3,
          endLabel: { show: !only && !dimmed, formatter: "{a}", color: C.muted, fontFamily: FONT, fontSize: 11 },
          labelLayout: { moveOverlap: "shiftY" },
          data: history.map((m) => [m.ts, m.lines.find((l) => l.id === line.id)?.[field] ?? null]),
          markLine: limit
            ? {
                silent: true,
                symbol: "none",
                lineStyle: { color: C.warn, type: "dashed" },
                label: { formatter: `기준 ${limit}℃`, position: "insideStartTop", color: C.warn, fontFamily: FONT },
                data: [{ yAxis: limit }],
              }
            : undefined,
        };
      }),
    };
  }, [history, field, selected, only, limit]);

  return <EChart option={option} className={className} label={field === "yield" ? "최근 60초 수율 선 그래프" : "최근 60초 온도 선 그래프"} />;
}
