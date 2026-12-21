import { Clock } from "./Clock";
import { ConnectionBadge } from "./ConnectionBadge";

export function PageHeader({ title }: { title: string }) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-bold">{title}</h1>
      <div className="flex items-center gap-4">
        <ConnectionBadge />
        <Clock />
      </div>
    </header>
  );
}
