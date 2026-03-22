import { create } from 'zustand';
import type { DashboardData } from '../types';

interface DashboardState {
  data: DashboardData | null;
  isLoading: boolean;
  lastFetchedAt: string | null;
  setData: (data: DashboardData) => void;
  setLoading: (v: boolean) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  data: null,
  isLoading: false,
  lastFetchedAt: null,

  setData: (data) =>
    set({ data, lastFetchedAt: new Date().toISOString() }),

  setLoading: (v) => set({ isLoading: v }),
}));
