"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { saveAlarm } from "@/app/actions/alarm";
import { HISTORY_SIZE } from "@/lib/constants";
import type { AlarmEvent, AlarmEventV2, Metrics, MetricsSource, ProcessMetrics } from "@/lib/types";

const MAX_PROCESS_ALARMS = 100;

/** 8회차 · 데이터 서버에 소켓으로 연결해 받는다. 돌려주는 모양은 useMockMetrics와 같다. */
export function useMetrics(): MetricsSource {
  const [data, setData] = useState<MetricsSource>({
    history: [],
    alarms: [],
    status: "connecting",
    processHistory: [],
    processReadings: [],
    processAlarms: [],
  });

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_DATA_SERVER_URL!, { transports: ["websocket"] });

    socket.on("connect", () => setData((prev) => ({ ...prev, status: "live" })));
    socket.on("disconnect", () => setData((prev) => ({ ...prev, status: "offline" })));
    socket.on("connect_error", () => setData((prev) => ({ ...prev, status: "offline" })));

    socket.on("metrics", (metrics: Metrics) =>
      setData((prev) => ({ ...prev, history: [...prev.history, metrics].slice(-HISTORY_SIZE) })),
    );
    socket.on("alarm", (alarm: AlarmEvent) => {
      setData((prev) => ({ ...prev, alarms: [alarm, ...prev.alarms] }));
      saveAlarm(alarm).catch((error) => console.error("알람 저장 실패", error));
    });

    // PR #5 확정 규격 확장 이벤트 (C 담당 saveAlarm() 확장 전에는 화면 상태에만 보관)
    socket.on("process-metrics", (pm: ProcessMetrics) =>
      setData((prev) => ({
        ...prev,
        processReadings: pm.readings,
        processHistory: [...(prev.processHistory ?? []), pm].slice(-HISTORY_SIZE),
      })),
    );
    socket.on("process-alarm", (alarm: AlarmEventV2) =>
      setData((prev) => ({
        ...prev,
        processAlarms: [alarm, ...(prev.processAlarms ?? [])].slice(0, MAX_PROCESS_ALARMS),
      })),
    );

    return () => {
      socket.disconnect();
    };
  }, []);

  return data;
}
