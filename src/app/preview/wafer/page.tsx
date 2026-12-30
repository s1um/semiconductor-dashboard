import { notFound } from "next/navigation";
import { WaferPanel } from "@/components/WaferPanel";
import { SAMPLE_WAFER } from "@/lib/wafer";

// DB와 로그인 없이 웨이퍼 맵만 보는 임시 페이지. EDS 공정 페이지가 생기면 지운다.
export default function WaferPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto max-w-5xl p-4 lg:p-6">
      <h1 className="mb-5 text-xl font-bold">웨이퍼 맵 (미리보기)</h1>
      <WaferPanel wafer={SAMPLE_WAFER} note="예시 데이터" />
    </main>
  );
}
