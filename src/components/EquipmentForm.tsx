"use client";

import { useActionState } from "react";
import { createEquipment } from "@/app/actions/equipment";
import { EQUIPMENT_TYPES, LINES } from "@/lib/constants";

const field = "mt-1 w-full rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink";

export function EquipmentForm() {
  const [state, action, pending] = useActionState(createEquipment, null);

  return (
    <form action={action} className="mt-3 space-y-3">
      <label className="block text-sm text-muted">
        설비 이름
        <input name="name" required maxLength={40} placeholder="예: ETCH-05" className={field} />
      </label>
      <label className="block text-sm text-muted">
        공정
        <select name="type" className={field}>
          {EQUIPMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="block text-sm text-muted">
        라인
        <select name="lineId" className={field}>
          {LINES.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
      <button disabled={pending} className="w-full cursor-pointer rounded-md bg-brand py-2 text-sm font-semibold text-bg disabled:opacity-60">
        {pending ? "등록 중" : "설비 등록"}
      </button>
      <p role="status" className={`min-h-5 text-sm ${state?.ok ? "text-brand" : "text-danger"}`}>{state?.message}</p>
    </form>
  );
}
