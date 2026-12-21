"use server";

import { getSession } from "@/lib/auth";
import { LINES, TEMP_LIMIT } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import type { AlarmEvent } from "@/lib/types";

/** 소켓으로 받은 알람을 DB에 남긴다. 여러 화면이 동시에 보내도 한 건만 저장된다. */
export async function saveAlarm({ ts, lineId, type, value }: AlarmEvent) {
  if (!(await getSession())) return;

  // 브라우저가 보낸 값은 그대로 믿지 않는다
  const valid =
    type === "TEMP_HIGH" &&
    LINES.some((l) => l.id === lineId) &&
    Number.isFinite(value) && value > TEMP_LIMIT && value < 200 &&
    Number.isFinite(ts) && Math.abs(Date.now() - ts) < 5 * 60 * 1000;
  if (!valid) return;

  await prisma.alarm.createMany({
    data: [{ lineId, type, value, createdAt: new Date(ts) }],
    skipDuplicates: true,
  });
}
