"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { EChart } from "./EChart";
import { C, categoryAxis, FONT, tooltip, valueAxis } from "./theme";

export type LimitLineSet = {
  lcl: number | null;
  ucl: number | null;
  lsl: number | null;
  usl: number | null;
};

export type TrendPoint = {
  label: string;
  value: number;
};

/**
 * 공정 변수 추이 선 그래프 (PR #5 규격 반영).
 * 한쪽 한계만 있는 지표는 null 인 기준선을 자동으로 건너뛰고 있는 쪽만 그린다.
 */
export function ParameterTrendChart({
  name,
  unit,
  points,
  limits,
}: {
  name: string;
  unit: string;
  points: TrendPoint[];
  limits: LimitLineSet;
}) {
  const option = useMemo<EChartsOption>(() => {
    const activeLimits = [
      { key: "USL", value: limits.usl, color: C.danger, type: "solid" as const },
      { key: "UCL", value: limits.ucl, color: C.warn, type: "dashed" as const },
      { key: "LCL", value: limits.lcl, color: C.warn, type: "dashed" as const },
      { key: "LSL", value: limits.lsl, color: C.danger, type: "solid" as const },
    ].filter((item): item is { key: string; value: number; color: string; type: "solid" | "dashed" } => item.value !== null);

    const numericValues = [...points.map((p) => p.value), ...activeLimits.map((l) => l.value)];
    const rawMin = numericValues.length ? Math.min(...numericValues) : 0;
    const rawMax = numericValues.length ? Math.max(...numericValues) : 100;
    const pad = Math.max((rawMax - rawMin) * 0.15, Math.abs(rawMax) * 0.02, 0.5);
    const min = Number((rawMin - pad).toFixed(2));
    const max = Number((rawMax + pad).toFixed(2));

    const lastPoint = points.at(-1);
    const isCritical =
      lastPoint !== undefined &&
      ((limits.usl !== null && lastPoint.value > limits.usl) || (limits.lsl !== null && lastPoint.value < limits.lsl));
    const isWarn =
      lastPoint !== undefined &&
      !isCritical &&
      ((limits.ucl !== null && lastPoint.value > limits.ucl) || (limits.lcl !== null && lastPoint.value < limits.lcl));
    const seriesColor = isCritical ? C.danger : isWarn ? C.warn : C.brand;

    return {
      animation: false,
      grid: { left: 54, right: 20, top: 28, bottom: 28 },
      tooltip: {
        ...tooltip,
        trigger: "axis",
        valueFormatter: (v) => `${Number(v)} ${unit}`,
      },
      xAxis: {
        type: "category",
        data: points.map((p) => p.label),
        ...categoryAxis,
      },
      yAxis: {
        type: "value",
        min,
        max,
        ...valueAxis,
        axisLabel: { ...valueAxis.axisLabel, formatter: `{value}` },
      },
      series: [
        {
          name,
          type: "line",
          showSymbol: true,
          symbolSize: 6,
          color: seriesColor,
          lineStyle: { width: 2.5 },
          data: points.map((p) => p.value),
          markLine: activeLimits.length
            ? {
                silent: true,
                symbol: "none",
                data: activeLimits.map((l) => ({
                  yAxis: l.value,
                  lineStyle: { color: l.color, type: l.type, width: 1.5 },
                  label: {
                    formatter: `${l.key} ${l.value}${unit}`,
                    position: "insideEndTop",
                    color: l.color,
                    fontFamily: FONT,
                    fontSize: 11,
                  },
                })),
              }
            : undefined,
        },
      ],
    };
  }, [name, unit, points, limits]);

  return <EChart option={option} label={`${name} (${unit}) 시간 추이 그래프`} className="h-64" />;
}
