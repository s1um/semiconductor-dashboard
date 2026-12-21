import { DashboardClient } from "@/components/DashboardClient";
import { PageHeader } from "@/components/PageHeader";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { denied } = await searchParams;
  return (
    <>
      <PageHeader title="공정 현황" />
      {denied && (
        <p role="alert" className="mb-4 rounded-md bg-panel px-4 py-3 text-sm text-warn">
          ⚠ 설비 관리는 관리자만 들어갈 수 있어요.
        </p>
      )}
      <DashboardClient />
    </>
  );
}
