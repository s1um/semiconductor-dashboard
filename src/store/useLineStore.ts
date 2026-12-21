import { create } from "zustand";

// 3회차 · 여러 블록이 함께 보는 값. null이면 전체 라인.
type LineStore = {
  selectedLine: number | null;
  selectLine: (id: number | null) => void;
};

export const useLineStore = create<LineStore>((set) => ({
  selectedLine: null,
  selectLine: (id) => set({ selectedLine: id }),
}));
