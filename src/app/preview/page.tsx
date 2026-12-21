import { notFound } from "next/navigation";
import { DashboardClient } from "@/components/DashboardClient";
import { MetricsProvider } from "@/components/MetricsProvider";
import { PageHeader } from "@/components/PageHeader";

// DB와 로그인 없이 화면만 보는 임시 페이지. 개발 중에만 열리고, 다 봤으면 이 폴더를 지우면 된다.
export default function PreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <MetricsProvider savedAlarms={[]}>
      <main className="p-4 lg:p-6">
        <PageHeader title="공정 현황 (미리보기)" />
        <DashboardClient />
      </main>
    </MetricsProvider>
  );
}
