import { MetricsProvider } from "@/components/MetricsProvider";
import { Sidebar } from "@/components/Sidebar";
import { requireUser } from "@/lib/auth";
import { getTodayAlarms } from "@/lib/queries";

// 안쪽 페이지가 바뀌어도 이 틀은 유지된다. 그래서 소켓 연결도 끊기지 않는다.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireUser();
  const savedAlarms = await getTodayAlarms();

  return (
    <MetricsProvider savedAlarms={savedAlarms}>
      <div className="lg:flex">
        <Sidebar session={session} />
        <main className="min-w-0 flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </MetricsProvider>
  );
}
