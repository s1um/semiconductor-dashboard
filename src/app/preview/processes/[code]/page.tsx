import Link from "next/link";
import { notFound } from "next/navigation";
import { MetricsProvider } from "@/components/MetricsProvider";
import { PageHeader } from "@/components/PageHeader";
import { ProcessDetailClient } from "@/components/processes/ProcessDetailClient";
import { PROCESS_DATA, PROCESS_SLUGS, type ProcessSlug } from "@/components/processes/processSamples";

const PREVIEW_LINKS: { slug: ProcessSlug; label: string }[] = [
  { slug: "photo", label: "3. 포토" },
  { slug: "etch", label: "4. 식각" },
  { slug: "dep", label: "5. 증착" },
  { slug: "eds", label: "7. EDS·수율" },
];

// DB와 로그인 없이 공정별 화면만 보는 개발용 미리보기. 프로덕션에서는 열리지 않는다.
export default async function ProcessPreviewPage({ params }: { params: Promise<{ code: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();

  const { code } = await params;
  const slug = code.toLowerCase();
  if (!PROCESS_SLUGS.includes(slug as ProcessSlug)) notFound();
  const data = PROCESS_DATA[slug as ProcessSlug];

  return (
    <MetricsProvider savedAlarms={[]}>
      <main className="mx-auto max-w-6xl space-y-4 p-4 lg:p-6">
        <PageHeader title={`${data.title} (미리보기)`} />
        <nav className="flex flex-wrap gap-1.5" aria-label="공정 미리보기 전환">
          <Link href="/preview" className="rounded-md bg-panel px-3 py-1.5 text-xs text-muted hover:text-ink">
            전체 현황
          </Link>
          {PREVIEW_LINKS.map((item) => (
            <Link
              key={item.slug}
              href={`/preview/processes/${item.slug}`}
              className={`rounded-md px-3 py-1.5 text-xs ${
                item.slug === slug ? "bg-brand font-semibold text-bg" : "bg-panel text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <ProcessDetailClient data={data} />
      </main>
    </MetricsProvider>
  );
}
