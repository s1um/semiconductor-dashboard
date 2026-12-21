"use client";

import { useEffect, useState } from "react";

export function Clock() {
  // 서버와 브라우저의 시각이 다르면 화면이 어긋나므로, 시각은 화면이 뜬 뒤에 채운다
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <time className="text-sm tabular-nums text-muted">
      {now ? now.toLocaleTimeString("en-GB") : "--:--:--"}
    </time>
  );
}
