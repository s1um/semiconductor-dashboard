"use client";

import { useEffect, useState } from "react";
import { HISTORY_SIZE } from "@/lib/constants";
import { createAlarmDetector, createSimulator } from "@/lib/mock";
import type { MetricsSource } from "@/lib/types";

/** 7회차 · 가짜 데이터를 브라우저에서 1초마다 만든다 */
export function useMockMetrics(): MetricsSource {
  const [data, setData] = useState<MetricsSource>({ history: [], alarms: [], status: "mock" });

  useEffect(() => {
    const next = createSimulator();
    const detect = createAlarmDetector();
    const timer = setInterval(() => {
      const metrics = next();
      const alarms = detect(metrics);
      setData((prev) => ({
        status: "mock",
        history: [...prev.history, metrics].slice(-HISTORY_SIZE),
        alarms: alarms.length ? [...alarms, ...prev.alarms] : prev.alarms,
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return data;
}
