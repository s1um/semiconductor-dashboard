"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { EChart } from "./EChart";
import { C, FONT } from "./theme";

/** 게이지 · 지금 전체 가동률은 몇 %인가? */
export function OperationGauge({ value }: { value: number }) {
  const option = useMemo<EChartsOption>(
    () => ({
      series: [
        {
          type: "gauge",
          startAngle: 200,
          endAngle: -20,
          center: ["50%", "68%"],
          radius: "110%",
          progress: { show: true, width: 12, roundCap: true, itemStyle: { color: C.brand } },
          axisLine: { roundCap: true, lineStyle: { width: 12, color: [[1, C.line]] } },
          pointer: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          detail: { formatter: "{value}%", color: C.ink, fontSize: 26, fontWeight: "bold", fontFamily: FONT, offsetCenter: [0, "-8%"] },
          data: [{ value }],
        },
      ],
    }),
    [value],
  );
  return <EChart option={option} label={`가동률 ${value}%`} className="h-28" />;
}
