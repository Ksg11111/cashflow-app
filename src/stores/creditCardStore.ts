import { create } from 'zustand';
import type { CreditCard } from '../types';

interface CreditCardState {
  cards: CreditCard[];
  isLoading: boolean;
  setCards: (cards: CreditCard[]) => void;
  addCard: (card: CreditCard) => void;
  updateCard: (cardId: string, patch: Partial<CreditCard>) => void;
  deleteCard: (cardId: string) => void;
  setMonthlyUsage: (cardId: string, yearMonth: string, amount: number) => void;
}

export const useCreditCardStore = create<CreditCardState>((set) => ({
  cards: [],
  isLoading: false,

  setCards: (cards) => set({ cards }),

  addCard: (card) =>
    set((state) => ({ cards: [...state.cards, card] })),

  updateCard: (cardId, patch) =>
    set((state) => ({
      cards: state.cards.map((c) => (c.cardId === cardId ? { ...c, ...patch } : c)),
    })),

  deleteCard: (cardId) =>
    set((state) => ({ cards: state.cards.filter((c) => c.cardId !== cardId) })),

  setMonthlyUsage: (cardId, yearMonth, amount) =>
    set((state) => ({
      cards: state.cards.map((c) =>
        c.cardId === cardId
          ? { ...c, monthlyUsages: { ...c.monthlyUsages, [yearMonth]: amount } }
          : c
      ),
    })),
}));
