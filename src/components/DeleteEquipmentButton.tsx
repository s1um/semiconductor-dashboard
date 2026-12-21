"use client";

import { deleteEquipment } from "@/app/actions/equipment";

export function DeleteEquipmentButton({ id, name }: { id: number; name: string }) {
  return (
    <form
      action={deleteEquipment}
      onSubmit={(e) => {
        if (!confirm(`${name} 설비를 삭제할까요?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button aria-label={`${name} 삭제`} className="cursor-pointer px-2 py-1 text-danger hover:underline">삭제</button>
    </form>
  );
}
