"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { EQUIPMENT_TYPES, LINES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export type EquipmentState = { ok: boolean; message: string } | null;

export async function createEquipment(
  _prev: EquipmentState,
  formData: FormData,
): Promise<EquipmentState> {
  // 화면에서 버튼을 숨겨도 이 함수는 직접 부를 수 있다. 그래서 여기서 다시 확인한다.
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "");
  const lineId = Number(formData.get("lineId"));

  if (!name || name.length > 40) return { ok: false, message: "설비 이름은 1~40자로 적어 주세요." };
  if (!EQUIPMENT_TYPES.some((t) => t === type)) return { ok: false, message: "공정 종류를 골라 주세요." };
  if (!LINES.some((l) => l.id === lineId)) return { ok: false, message: "라인을 골라 주세요." };

  const { count } = await prisma.equipment.createMany({
    data: [{ name, type, lineId }],
    skipDuplicates: true,
  });
  if (count === 0) return { ok: false, message: `라인 ${lineId}에 이미 ${name} 설비가 있어요.` };

  revalidatePath("/dashboard", "layout"); // 목록을 다시 그린다
  return { ok: true, message: `${name} 설비를 등록했어요.` };
}

export async function deleteEquipment(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  // deleteMany는 이미 지워진 설비여도 에러를 내지 않는다
  await prisma.equipment.deleteMany({ where: { id } });
  revalidatePath("/dashboard", "layout");
}
