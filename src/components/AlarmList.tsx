import type { AlarmEvent } from "@/lib/types";

const time = (ts: number) =>
  new Date(ts).toLocaleTimeString("en-GB", { timeZone: "Asia/Seoul" });

export function AlarmList({ alarms }: { alarms: AlarmEvent[] }) {
  if (alarms.length === 0) {
    return <p className="mt-3 text-sm text-muted">오늘 울린 알람이 없어요.</p>;
  }
  return (
    <ul className="mt-3 max-h-56 overflow-y-auto text-sm" aria-live="polite">
      {alarms.slice(0, 20).map((alarm) => (
        <li key={`${alarm.lineId}-${alarm.ts}`} className="flex justify-between gap-3 border-t border-line py-2.5">
          <span>
            <span className="text-warn">⚠</span> {alarm.message} · {alarm.value.toFixed(1)}℃
          </span>
          <time className="shrink-0 tabular-nums text-muted">{time(alarm.ts)}</time>
        </li>
      ))}
    </ul>
  );
}
