"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { TEMP_LIMIT } from "@/lib/constants";
import type { LineMetric } from "@/lib/types";
import { EChart } from "./EChart";
import { C, categoryAxis, FONT, tooltip, valueAxis } from "./theme";

/** 막대 + 기준선 · 어느 라인 온도가 기준 80℃를 넘었나? */
export function TempBarChart({ lines, selected }: { lines: LineMetric[]; selected: number | null }) {
  const option = useMemo<EChartsOption>(
    () => ({
      animationDurationUpdate: 300,
      grid: { left: 44, right: 12, top: 24, bottom: 28 },
      tooltip: { ...tooltip, trigger: "item", valueFormatter: (v) => `${Number(v).toFixed(1)}℃` },
      xAxis: { type: "category", data: lines.map((l) => l.name), ...categoryAxis },
      yAxis: { type: "value", min: 0, max: 100, ...valueAxis, axisLabel: { ...valueAxis.axisLabel, formatter: "{value}℃" } },
      series: [
        {
          name: "설비 온도",
          type: "bar",
          barMaxWidth: 28,
          data: lines.map((l) => {
            const hot = l.temp > TEMP_LIMIT;
            return {
              value: l.temp,
              itemStyle: {
                color: hot ? C.warn : C.bar,
                opacity: selected !== null && selected !== l.id ? 0.35 : 1,
                borderRadius: [4, 4, 0, 0],
              },
              label: { show: true, position: "insideTop", formatter: hot ? "⚠\n{c}" : "{c}", color: hot ? "#1a1204" : "#ffffff", fontFamily: FONT, fontSize: 11 },
            };
          }),
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { color: C.warn, type: "dashed" },
            label: { formatter: `기준 ${TEMP_LIMIT}℃`, position: "insideEndTop", color: C.warn, fontFamily: FONT },
            data: [{ yAxis: TEMP_LIMIT }],
          },
        },
      ],
    }),
    [lines, selected],
  );
  return <EChart option={option} label="라인별 설비 온도 막대그래프" className="h-72" />;
}
