import "server-only";
import { prisma } from "./prisma";
import type { AlarmEvent } from "./types";
import { TEMP_LIMIT } from "./constants";

export function getEquipment(lineId?: number) {
  return prisma.equipment.findMany({
    where: { lineId },
    include: { line: { select: { name: true } } },
    orderBy: [{ lineId: "asc" }, { name: "asc" }],
  });
}

/** 한국 시간으로 오늘 0시 */
function startOfTodayKst() {
  const KST = 9 * 60 * 60 * 1000;
  const DAY = 24 * 60 * 60 * 1000;
  return new Date(Math.floor((Date.now() + KST) / DAY) * DAY - KST);
}

export async function getTodayAlarms(): Promise<AlarmEvent[]> {
  const rows = await prisma.alarm.findMany({
    where: { createdAt: { gte: startOfTodayKst() } },
    include: { line: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => ({
    ts: row.createdAt.getTime(),
    lineId: row.lineId,
    type: "TEMP_HIGH",
    value: row.value,
    threshold: TEMP_LIMIT,
    message: `${row.line.name} 온도 초과`,
  }));
}
