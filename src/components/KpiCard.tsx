const TONES = { good: "text-brand", plain: "text-ink", warn: "text-warn" };

export function KpiCard({
  title,
  value,
  note,
  tone = "plain",
}: {
  title: string;
  value: string;
  note?: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <section className="flex min-w-0 flex-col rounded-lg bg-panel p-4">
      <h2 className="text-sm text-muted">{title}</h2>
      <p className={`mt-2 text-3xl font-bold ${TONES[tone]}`}>{value}</p>
      {note && <p className="mt-auto pt-2 text-xs text-muted">{note}</p>}
    </section>
  );
}
