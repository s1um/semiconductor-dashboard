import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { ProcessDetailClient } from "@/components/processes/ProcessDetailClient";
import { PROCESS_DATA, PROCESS_SLUGS, type ProcessSlug } from "@/components/processes/processSamples";
import { requireUser } from "@/lib/auth";

export default async function ProcessPage({ params }: { params: Promise<{ code: string }> }) {
  await requireUser();
  const { code } = await params;
  const slug = code.toLowerCase();

  if (!PROCESS_SLUGS.includes(slug as ProcessSlug)) notFound();
  const data = PROCESS_DATA[slug as ProcessSlug];

  return (
    <>
      <PageHeader title={data.title} />
      <ProcessDetailClient data={data} />
    </>
  );
}
