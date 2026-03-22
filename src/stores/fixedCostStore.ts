import { create } from 'zustand';
import type { FixedCost } from '../types';

interface FixedCostState {
  items: FixedCost[];
  isLoading: boolean;
  setItems: (items: FixedCost[]) => void;
  addItem: (item: FixedCost) => void;
  updateItem: (costId: string, patch: Partial<FixedCost>) => void;
  deleteItem: (costId: string) => void;
}

export const useFixedCostStore = create<FixedCostState>((set) => ({
  items: [],
  isLoading: false,

  setItems: (items) => set({ items }),

  addItem: (item) =>
    set((state) => ({ items: [...state.items, item] })),

  updateItem: (costId, patch) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.costId === costId ? { ...item, ...patch } : item
      ),
    })),

  deleteItem: (costId) =>
    set((state) => ({
      items: state.items.filter((item) => item.costId !== costId),
    })),
}));
