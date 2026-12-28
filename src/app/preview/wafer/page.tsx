import { notFound } from "next/navigation";
import { DefectBinPanel } from "@/components/DefectBinPanel";
import { WaferPanel } from "@/components/WaferPanel";
import { SAMPLE_WAFER } from "@/lib/wafer";

// DB와 로그인 없이 EDS 화면만 보는 임시 페이지. EDS 공정 페이지가 생기면 지운다.
export default function WaferPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto max-w-5xl p-4 lg:p-6">
      <h1 className="mb-5 text-xl font-bold">EDS 검사 결과 (미리보기)</h1>
      <div className="space-y-4">
        <WaferPanel wafer={SAMPLE_WAFER} note="예시 데이터" />
        <DefectBinPanel wafer={SAMPLE_WAFER} note="예시 데이터" />
      </div>
    </main>
  );
}
