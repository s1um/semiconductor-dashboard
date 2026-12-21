"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { saveAlarm } from "@/app/actions/alarm";
import { HISTORY_SIZE } from "@/lib/constants";
import type { AlarmEvent, Metrics, MetricsSource } from "@/lib/types";

/** 8회차 · 데이터 서버에 소켓으로 연결해 받는다. 돌려주는 모양은 useMockMetrics와 같다. */
export function useMetrics(): MetricsSource {
  const [data, setData] = useState<MetricsSource>({ history: [], alarms: [], status: "connecting" });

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

    return () => {
      socket.disconnect();
    };
  }, []);

  return data;
}
