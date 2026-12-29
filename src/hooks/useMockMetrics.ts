"use client";

import { useEffect, useState } from "react";
import { HISTORY_SIZE } from "@/lib/constants";
import {
  createAlarmDetector,
  createProcessAlarmDetector,
  createProcessSimulator,
  createSimulator,
} from "@/lib/mock";
import type { MetricsSource } from "@/lib/types";

const MAX_PROCESS_ALARMS = 100;

/** 7회차 · 가짜 데이터를 브라우저에서 1초마다 만든다 */
export function useMockMetrics(): MetricsSource {
  const [data, setData] = useState<MetricsSource>({
    history: [],
    alarms: [],
    status: "mock",
    processHistory: [],
    processReadings: [],
    processAlarms: [],
  });

  useEffect(() => {
    const next = createSimulator();
    const detect = createAlarmDetector();
    const nextProcess = createProcessSimulator();
    const detectProcess = createProcessAlarmDetector();

    const timer = setInterval(() => {
      const metrics = next();
      const alarms = detect(metrics);
      const processMetrics = nextProcess();
      const processAlarms = detectProcess(processMetrics);

      setData((prev) => ({
        status: "mock",
        history: [...prev.history, metrics].slice(-HISTORY_SIZE),
        alarms: alarms.length ? [...alarms, ...prev.alarms] : prev.alarms,
        processReadings: processMetrics.readings,
        processHistory: [...(prev.processHistory ?? []), processMetrics].slice(-HISTORY_SIZE),
        processAlarms: processAlarms.length
          ? [...processAlarms, ...(prev.processAlarms ?? [])].slice(0, MAX_PROCESS_ALARMS)
          : (prev.processAlarms ?? []),
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return data;
}
