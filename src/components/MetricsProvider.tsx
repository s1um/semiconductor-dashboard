"use client";

import { createContext, useContext, useMemo } from "react";
import { useMetrics } from "@/hooks/useMetrics";
import { useMockMetrics } from "@/hooks/useMockMetrics";
import type { MetricsSource } from "@/lib/types";

// 데이터 출처를 고르는 곳은 여기 한 줄뿐이다.
// 주소가 있으면 실시간 서버, 없으면 가짜 데이터. 차트는 어느 쪽인지 모른다.
const useSource = process.env.NEXT_PUBLIC_DATA_SERVER_URL ? useMetrics : useMockMetrics;

const MetricsContext = createContext<MetricsSource | null>(null);

export function MetricsProvider({
  savedAlarms,
  children,
}: {
  savedAlarms: MetricsSource["alarms"]; // DB에 저장된 오늘 알람
  children: React.ReactNode;
}) {
  const source = useSource();

  const value = useMemo(() => {
    // 새로 울린 알람은 DB 목록에도 다시 나타날 수 있으므로 라인+시각으로 중복을 없앤다
    const unique = new Map([...savedAlarms, ...source.alarms].map((a) => [`${a.lineId}-${a.ts}`, a]));
    return { ...source, alarms: [...unique.values()].sort((a, b) => b.ts - a.ts) };
  }, [source, savedAlarms]);

  return <MetricsContext.Provider value={value}>{children}</MetricsContext.Provider>;
}

export function useLiveMetrics() {
  const value = useContext(MetricsContext);
  if (!value) throw new Error("MetricsProvider 안에서만 쓸 수 있어요.");
  return value;
}
