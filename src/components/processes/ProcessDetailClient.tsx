"use client";

import { useState } from "react";
import { ParameterTrendChart } from "../charts/ParameterTrendChart";
import { KpiCard } from "../KpiCard";
import { Panel } from "../Panel";
import type { MetricStatus, ProcessPageData } from "./processSamples";

const STATUS_BADGE: Record<MetricStatus, { label: string; className: string }> = {
  NORMAL: { label: "정상", className: "bg-brand/15 text-brand" },
  WARNING: { label: "주의", className: "bg-warn/15 text-warn" },
  CRITICAL: { label: "이상", className: "bg-danger/15 text-danger" },
};

const STEP_STYLE = {
  normal: "border-line bg-panel-2",
  warn: "border-warn/60 bg-warn/10",
  danger: "border-danger/60 bg-danger/10",
} as const;

const LIMIT_KIND_TEXT = (lcl: number | null, ucl: number | null, lsl: number | null, usl: number | null) => {
  const hasLower = lcl !== null || lsl !== null;
  const hasUpper = ucl !== null || usl !== null;
  if (hasLower && hasUpper) return "상·하한 적용";
  if (hasUpper) return "상한만 적용 (하한 없음)";
  if (hasLower) return "하한만 적용 (상한 없음)";
  return "기준선 없음";
};

export function ProcessDetailClient({ data }: { data: ProcessPageData }) {
  const [selectedParam, setSelectedParam] = useState(data.parameters[0]?.parameter ?? "");
  const activeParam = data.parameters.find((p) => p.parameter === selectedParam) ?? data.parameters[0];

  const reworkBannerClass =
    data.reworkable === true
      ? "border-warn/50 bg-warn/10 text-warn"
      : data.reworkable === false
        ? "border-danger/50 bg-danger/10 text-danger"
        : "border-line bg-panel text-ink";

  return (
    <div className="space-y-4">
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4 ${reworkBannerClass}`}>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-panel-2 px-2 py-0.5 text-xs font-semibold text-ink">{data.code}</span>
            <span className="text-sm font-bold">{data.reworkBadge}</span>
          </div>
          <p className="text-xs text-ink/90">{data.reworkDescription}</p>
        </div>
        <span className="shrink-0 rounded-md bg-panel-2 px-2.5 py-1 text-xs text-muted">
          임시 예시 데이터 · 서버 연동 대기
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="양품률" value={data.kpis.goodRate} note={data.kpis.goodRateNote} tone="good" />
        <KpiCard
          title={data.kpis.actionCountLabel}
          value={data.kpis.actionCountValue}
          note={data.kpis.actionCountNote}
          tone={data.kpis.actionTone}
        />
        <KpiCard title="추적 로트" value={data.kpis.activeLots} note="lotId · waferId 필수" />
        <KpiCard
          title="이상·주의 건수"
          value={data.kpis.alertCount}
          note={data.reworkable === false ? "1순위 즉시 정지 알림" : "단계별 확인 필요"}
          tone={data.alerts.length ? "warn" : "plain"}
        />
      </div>

      <Panel title="공정 단계 흐름" note="설비 · 검사 관문">
        <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {data.steps.map((step) => (
            <li key={step.order} className={`min-w-0 rounded-md border p-3 ${STEP_STYLE[step.state]}`}>
              <p className="text-xs font-semibold text-muted">{step.order} 단계</p>
              <p className="mt-1 text-sm font-bold">{step.name}</p>
              <p className="mt-0.5 text-xs text-muted">{step.equipment}</p>
              <p className="mt-2 text-xs text-ink/90">{step.note}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 rounded-md bg-panel-2 px-3 py-2 text-xs text-muted">{data.gateHint}</p>
      </Panel>

      <div className={`grid gap-4 ${data.waferMap ? "xl:grid-cols-3" : ""}`}>
        <Panel
          title="핵심 변수 추이"
          note={
            activeParam
              ? `${activeParam.equipmentId} · ${LIMIT_KIND_TEXT(activeParam.lcl, activeParam.ucl, activeParam.lsl, activeParam.usl)}`
              : undefined
          }
          className={data.waferMap ? "xl:col-span-2" : ""}
        >
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="공정 변수 선택">
            {data.parameters.map((param) => {
              const isSelected = param.parameter === activeParam?.parameter;
              const statusDot =
                param.status === "CRITICAL" ? "text-danger" : param.status === "WARNING" ? "text-warn" : "text-brand";
              return (
                <button
                  key={param.parameter}
                  type="button"
                  onClick={() => setSelectedParam(param.parameter)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs ${
                    isSelected ? "bg-brand font-semibold text-bg" : "bg-panel-2 text-muted hover:text-ink"
                  }`}
                >
                  <span className={isSelected ? "text-bg" : statusDot}>●</span> {param.label}
                </button>
              );
            })}
          </div>

          {activeParam && (
            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-panel-2 px-3 py-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink">
                    {activeParam.lotId} · {activeParam.waferId}
                  </span>
                  <span className="text-muted">step {activeParam.stepNo}</span>
                  <span className="text-muted">정상 {activeParam.normalText}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="tabular-nums font-bold text-ink">
                    {activeParam.current} {activeParam.unit}
                  </span>
                  <span className={`rounded px-1.5 py-0.5 font-semibold ${STATUS_BADGE[activeParam.status].className}`}>
                    {STATUS_BADGE[activeParam.status].label}
                  </span>
                </div>
              </div>
              <ParameterTrendChart
                name={activeParam.label}
                unit={activeParam.unit}
                points={activeParam.points}
                limits={{
                  lcl: activeParam.lcl,
                  ucl: activeParam.ucl,
                  lsl: activeParam.lsl,
                  usl: activeParam.usl,
                }}
              />
            </div>
          )}
        </Panel>

        {data.waferMap && (
          <Panel title="웨이퍼 맵 (PR #6 연동 대기)" note={`${data.waferMap.lotId} · ${data.waferMap.waferId}`}>
            <div className="mt-3 flex aspect-square w-full max-w-[320px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-line bg-panel-2 p-5 text-center mx-auto">
              <p className="text-sm font-semibold text-ink">{data.waferMap.patternLabel}</p>
              <p className="text-xs text-muted">
                PR #6 (WaferMap.tsx · HeatmapChart) 머지 후 이 영역에 연결해요.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-die" /> 정상 (die)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-danger" /> 불량 (danger)
                </span>
              </div>
            </div>
          </Panel>
        )}
      </div>

      <Panel title="로트별 결과" note="lotId · waferId · 앞 공정 참고 이력">
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th className="py-2 pr-3 font-medium">로트 / 웨이퍼</th>
                <th className="py-2 pr-3 font-medium">설비 · 단계</th>
                <th className="py-2 pr-3 font-medium">{data.lotTableHeaders.primary}</th>
                <th className="py-2 pr-3 font-medium">{data.lotTableHeaders.secondary}</th>
                <th className="py-2 pr-3 font-medium">{data.lotTableHeaders.upstream}</th>
                <th className="py-2 font-medium">결과</th>
              </tr>
            </thead>
            <tbody>
              {data.lots.map((row) => {
                const badge = STATUS_BADGE[row.status];
                return (
                  <tr key={`${row.lotId}-${row.waferId}-${row.stepNo}`} className="border-t border-line">
                    <td className="py-2.5 pr-3 font-semibold tabular-nums">
                      {row.lotId} · {row.waferId}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-muted">
                      {row.equipmentId} (step {row.stepNo})
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">{row.primaryValue}</td>
                    <td className="py-2.5 pr-3 tabular-nums">{row.secondaryValue}</td>
                    <td className="py-2.5 pr-3 text-xs text-muted">{row.upstreamRef}</td>
                    <td className="py-2.5">
                      <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${badge.className}`}>
                        {row.outcome}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="측정값 이상 · 우선 알림" note="복구 불가(1순위) → 재작업/보류(2순위) → 주의(3순위)">
        <ul className="mt-3 space-y-2 text-sm">
          {data.alerts.map((alert) => {
            const badge = STATUS_BADGE[alert.status];
            return (
              <li key={alert.id} className="rounded-md border border-line bg-panel-2 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${badge.className}`}>
                      {alert.priority}순위 · {badge.label}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {alert.lotId} · {alert.waferId}
                    </span>
                    <span className="text-xs text-muted">
                      {alert.equipmentId} · {alert.phase}
                    </span>
                  </div>
                  <time className="text-xs tabular-nums text-muted">{alert.time}</time>
                </div>
                <p className="mt-1.5 text-xs text-ink">
                  <span className="font-semibold">{alert.parameter}</span> {alert.measured} (정상 {alert.normalRange}) →{" "}
                  {alert.defectType}
                </p>
                <p className="mt-1 text-xs text-muted">
                  알림 대상: <span className="text-ink/90">{alert.notifyTo}</span> · 즉시 조치:{" "}
                  <span className="text-ink/90">{alert.immediateAction}</span>
                </p>
              </li>
            );
          })}
        </ul>
      </Panel>

      <details className="rounded-lg bg-panel p-4">
        <summary className="cursor-pointer text-sm font-semibold">
          정상 범위와 근거 ({data.references.length}개 항목 · 문헌값 / 가정값 구분)
        </summary>
        <ul className="mt-3 space-y-2 text-xs">
          {data.references.map((ref) => (
            <li key={ref.item} className="rounded-md border border-line bg-panel-2 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-ink">{ref.item}</span>
                <span className="rounded bg-panel px-1.5 py-0.5 text-muted">{ref.kind}</span>
                <span className="rounded bg-panel px-1.5 py-0.5 text-brand">{ref.sourceType}</span>
                <span className="tabular-nums text-muted">{ref.normalRange}</span>
              </div>
              <p className="mt-1 text-muted">{ref.detail}</p>
              {ref.url && (
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-brand underline underline-offset-4 hover:text-ink"
                >
                  출처 보기
                </a>
              )}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
