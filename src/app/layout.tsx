import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "반도체 공정 운영 대시보드",
  description: "라인별 수율, 온도, 알람을 실시간으로 보는 대시보드",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
