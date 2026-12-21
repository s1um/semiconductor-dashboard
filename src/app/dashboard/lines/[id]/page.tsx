import { notFound } from "next/navigation";
import { LineDetailClient } from "@/components/LineDetailClient";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { requireUser } from "@/lib/auth";
import { LINES } from "@/lib/constants";
import { getEquipment } from "@/lib/queries";

export default async function LinePage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const line = LINES.find((l) => String(l.id) === id);
  if (!line) notFound();

  const equipment = await getEquipment(line.id);

  return (
    <>
      <PageHeader title={line.name} />
      <LineDetailClient lineId={line.id}>
        <Panel title="설비" note={`${equipment.length}대`}>
          {equipment.length === 0 ? (
            <p className="mt-3 text-sm text-muted">등록된 설비가 없어요.</p>
          ) : (
            <ul className="mt-3 text-sm">
              {equipment.map((e) => (
                <li key={e.id} className="flex justify-between border-t border-line py-2.5">
                  <span>{e.name}</span>
                  <span className="text-muted">{e.type}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </LineDetailClient>
    </>
  );
}
