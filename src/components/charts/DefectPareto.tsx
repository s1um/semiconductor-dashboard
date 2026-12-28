"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { DEFECT_CAUSES } from "@/lib/mock";
import { EChart } from "./EChart";
import { C, categoryAxis, FONT, tooltip, valueAxis } from "./theme";

const legendText = { color: C.muted, fontFamily: FONT };

type Cause = { name: string; count: number };

function paretoOption(causes: Cause[]): EChartsOption {
  const sorted = [...causes].sort((a, b) => b.count - a.count);
  const total = sorted.reduce((sum, d) => sum + d.count, 0);
  const percent = (n: number) => Math.round((n / total) * 1000) / 10;
  const share = sorted.map((d) => percent(d.count));
  const cumulative = sorted.map((_, i) => percent(sorted.slice(0, i + 1).reduce((s, d) => s + d.count, 0)));

  // 비중과 누적을 모두 %로 바꿔 축 하나로 읽는다
  return {
    grid: { left: 44, right: 12, top: 40, bottom: 28 },
    legend: { top: 4, left: 0, itemWidth: 12, itemHeight: 8, selectedMode: false, textStyle: legendText },
    tooltip: { ...tooltip, trigger: "axis", valueFormatter: (v) => `${v}%` },
    xAxis: { type: "category", data: sorted.map((d) => d.name), ...categoryAxis, axisLabel: { ...categoryAxis.axisLabel, interval: 0, fontSize: 11 } },
    yAxis: { type: "value", min: 0, max: 100, ...valueAxis, axisLabel: { ...valueAxis.axisLabel, formatter: "{value}%" } },
    series: [
      {
        name: "비중",
        type: "bar",
        barMaxWidth: 28,
        color: C.bar,
        itemStyle: { borderRadius: [4, 4, 0, 0] },
        data: share,
      },
      {
        name: "누적 비중",
        type: "line",
        color: C.muted,
        lineStyle: { width: 2 },
        symbol: "circle",
        symbolSize: 8,
        data: cumulative,
      },
    ],
  };
}

/** 파레토 · 불량 원인 중 무엇부터 잡아야 하나? 값을 주지 않으면 현황 화면의 예시 데이터를 쓴다. */
export function DefectPareto({
  causes = DEFECT_CAUSES,
  label = "불량 원인 파레토 차트",
}: {
  causes?: Cause[];
  label?: string;
}) {
  const option = useMemo(() => paretoOption(causes), [causes]);
  return <EChart option={option} label={label} className="h-60" />;
}
