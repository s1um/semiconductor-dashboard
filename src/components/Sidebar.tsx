"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/auth";
import { LINES, TEMP_LIMIT } from "@/lib/constants";
import type { Session } from "@/lib/jwt";
import { useLineStore } from "@/store/useLineStore";
import { useLiveMetrics } from "./MetricsProvider";

const PROCESS_LINKS = [
  { href: "/dashboard/processes/photo", label: "3. 포토" },
  { href: "/dashboard/processes/etch", label: "4. 식각" },
  { href: "/dashboard/processes/dep", label: "5. 증착" },
  { href: "/dashboard/processes/eds", label: "7. EDS·수율" },
] as const;

export function Sidebar({ session }: { session: Session }) {
  const pathname = usePathname();
  const selectLine = useLineStore((s) => s.selectLine);
  const current = useLiveMetrics().history.at(-1);

  const linkClass = (href: string) =>
    `flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm ${
      pathname === href ? "bg-panel-2 font-semibold text-ink" : "text-muted hover:bg-panel-2 hover:text-ink"
    }`;

  return (
    <aside className="flex flex-col gap-3 bg-panel p-4 lg:sticky lg:top-0 lg:h-dvh lg:w-56 lg:shrink-0">
      <p className="px-3 font-bold lg:py-2">반도체 공정 운영</p>

      <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="주 메뉴">
        <Link href="/dashboard" onClick={() => selectLine(null)} className={linkClass("/dashboard")}>
          대시보드
        </Link>
        {LINES.map((line) => {
          const temp = current?.lines.find((l) => l.id === line.id)?.temp ?? 0;
          const href = `/dashboard/lines/${line.id}`;
          return (
            <Link key={line.id} href={href} onClick={() => selectLine(line.id)} className={linkClass(href)}>
              {line.name}
              {temp > TEMP_LIMIT && <span className="text-xs text-warn">⚠ 과열</span>}
            </Link>
          );
        })}
        <p className="hidden px-3 pt-3 text-xs font-medium text-muted lg:block">공정별</p>
        {PROCESS_LINKS.map((item) => (
          <Link key={item.href} href={item.href} className={linkClass(item.href)}>
            {item.label}
          </Link>
        ))}
        {session.role === "ADMIN" && (
          <Link href="/dashboard/equipment" className={linkClass("/dashboard/equipment")}>
            설비 관리
          </Link>
        )}
      </nav>

      <div className="flex items-center justify-between gap-2 px-3 text-xs text-muted lg:mt-auto lg:flex-col lg:items-start">
        <p className="min-w-0 break-all">
          {session.email} · {session.role === "ADMIN" ? "관리자" : "작업자"}
        </p>
        <form action={logout}>
          <button className="cursor-pointer py-1 underline underline-offset-4 hover:text-ink">로그아웃</button>
        </form>
      </div>
    </aside>
  );
}
