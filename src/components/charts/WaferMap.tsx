"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { binName, type Wafer } from "@/lib/wafer";
import { EChart } from "./EChart";
import { C, tooltip } from "./theme";

/** 웨이퍼 맵 · 불량이 웨이퍼의 어디에 몰렸나? */
export function WaferMap({ map, bins, label }: Pick<Wafer, "map" | "bins"> & { label: string }) {
  const option = useMemo<EChartsOption>(() => {
    const axis = { type: "category" as const, show: false };
    return {
      animation: false,
      grid: { left: 0, right: 0, top: 0, bottom: 0 },
      tooltip: {
        ...tooltip,
        formatter: (params) => {
          const [col, row, die] = (params as unknown as { value: number[] }).value;
          return `${die === 2 ? `✕ 불량 · ${binName(bins[row]?.[col])}` : "정상"}<br/>열 ${col + 1}, 행 ${row + 1}`;
        },
      },
      xAxis: { ...axis, data: (map[0] ?? []).map((_, col) => col) },
      yAxis: { ...axis, data: map.map((_, row) => row), inverse: true },
      visualMap: {
        show: false,
        type: "piecewise",
        dimension: 2,
        pieces: [
          { value: 1, color: C.die },
          { value: 2, color: C.danger },
        ],
      },
      series: [
        {
          type: "heatmap",
          data: map.flatMap((cells, row) => cells.flatMap((die, col) => (die === 0 ? [] : [[col, row, die]]))),
          itemStyle: { borderColor: C.panel, borderWidth: 1, borderRadius: 2 },
          emphasis: { itemStyle: { borderColor: C.ink, borderWidth: 2 } },
        },
      ],
    };
  }, [map, bins]);

  return <EChart option={option} label={label} className="aspect-square" />;
}
