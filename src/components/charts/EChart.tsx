"use client";

import { useEffect, useRef } from "react";
import { BarChart, GaugeChart, HeatmapChart, LineChart } from "echarts/charts";
import { GridComponent, LegendComponent, MarkLineComponent, TooltipComponent, VisualMapComponent } from "echarts/components";
import * as echarts from "echarts/core";
import { LabelLayout } from "echarts/features";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsOption } from "echarts";

// 쓰는 차트만 등록해서 내려받는 용량을 줄인다
echarts.use([
  BarChart, GaugeChart, HeatmapChart, LineChart, GridComponent, LegendComponent,
  MarkLineComponent, TooltipComponent, VisualMapComponent, LabelLayout, CanvasRenderer,
]);

/** 모든 차트가 함께 쓰는 틀. 만들기, 크기 맞추기, 치우기를 여기서만 한다. */
export function EChart({ option, label, className = "h-64" }: { option: EChartsOption; label: string; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const box = boxRef.current!;
    const chart = echarts.init(box);
    chartRef.current = chart;
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(box);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, []);

  useEffect(() => {
    chartRef.current?.setOption(option);
  }, [option]);

  return <div ref={boxRef} role="img" aria-label={label} className={`w-full ${className}`} />;
}
