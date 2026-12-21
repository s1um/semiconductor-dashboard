import { DeleteEquipmentButton } from "@/components/DeleteEquipmentButton";
import { EquipmentForm } from "@/components/EquipmentForm";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { requireAdmin } from "@/lib/auth";
import { getEquipment } from "@/lib/queries";

export default async function EquipmentPage() {
  await requireAdmin();
  const equipment = await getEquipment();

  return (
    <>
      <PageHeader title="설비 관리" />
      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Panel title="새 설비">
          <EquipmentForm />
        </Panel>
        <Panel title="설비 목록" note={`${equipment.length}대`} className="xl:col-span-2">
          {equipment.length === 0 ? (
            <p className="mt-3 text-sm text-muted">등록된 설비가 없어요. 첫 설비를 등록해 보세요.</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-xs text-muted">
                <tr>
                  <th className="pb-2 font-normal">이름</th>
                  <th className="pb-2 font-normal">공정</th>
                  <th className="pb-2 font-normal">라인</th>
                  <th><span className="sr-only">삭제</span></th>
                </tr>
              </thead>
              <tbody>
                {equipment.map((e) => (
                  <tr key={e.id} className="border-t border-line">
                    <td className="py-2 break-all">{e.name}</td>
                    <td>{e.type}</td>
                    <td>{e.line.name}</td>
                    <td className="text-right"><DeleteEquipmentButton id={e.id} name={e.name} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
    </>
  );
}
