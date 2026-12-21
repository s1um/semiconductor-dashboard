"use client";

import type { ConnectionStatus } from "@/lib/types";
import { useLiveMetrics } from "./MetricsProvider";

const LABELS: Record<ConnectionStatus, { text: string; dot: string }> = {
  live: { text: "실시간 연결됨", dot: "bg-brand" },
  mock: { text: "가짜 데이터", dot: "bg-muted" },
  connecting: { text: "연결 중", dot: "bg-muted" },
  offline: { text: "연결 끊김, 다시 시도 중", dot: "bg-warn" },
};

export function ConnectionBadge() {
  const { text, dot } = LABELS[useLiveMetrics().status];
  return (
    <span className="flex items-center gap-2 text-sm text-muted" role="status">
      <span className={`size-2 rounded-full ${dot}`} />
      {text}
    </span>
  );
}
