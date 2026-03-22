// ─── Category ────────────────────────────────────────────────────────────────
export type Category =
  | 'housing'    // 住居
  | 'telecom'    // 通信
  | 'subscription' // サブスク
  | 'insurance'  // 保険
  | 'loan'       // ローン
  | 'utility'    // 光熱費
  | 'other';     // その他

export const CATEGORY_LABELS: Record<Category, string> = {
  housing: '住居',
  telecom: '通信',
  subscription: 'サブスク',
  insurance: '保険',
  loan: 'ローン',
  utility: '光熱費',
  other: 'その他',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  housing: '🏠',
  telecom: '📱',
  subscription: '📺',
  insurance: '🛡️',
  loan: '🏦',
  utility: '💡',
  other: '📌',
};

// ─── PaymentMethod ────────────────────────────────────────────────────────────
export type PaymentMethod = 'bank' | 'credit';

// ─── FixedCost ────────────────────────────────────────────────────────────────
export interface FixedCost {
  costId: string;
  name: string;
  amount: number;
  debitDay: number; // 1〜28, 0=月末
  category: Category;
  paymentMethod: PaymentMethod;
  creditCardId?: string;
  memo?: string;
  isActive: boolean;
  createdAt: string;
}

// ─── CreditCard ───────────────────────────────────────────────────────────────
export type CardColor = 'red' | 'blue' | 'green' | 'gold' | 'purple' | 'gray';

export interface CreditCard {
  cardId: string;
  name: string;
  closingDay: number; // 締め日
  debitDay: number;   // 引き落とし日
  debitMonthOffset: number; // 0=当月, 1=翌月
  color: CardColor;
  monthlyUsages: Record<string, number>; // { "2026-03": 42800 }
}

// ─── Balance ─────────────────────────────────────────────────────────────────
export interface BalanceEntry {
  yearMonth: string; // "2026-03"
  balance: number;
  updatedAt: string;
}

// ─── Dashboard (APIレスポンス) ────────────────────────────────────────────────
export interface DebitItem {
  id: string;
  name: string;
  amount: number;
  debitDate: string; // "2026-03-27"
  category: Category;
  type: 'fixed' | 'credit';
  cardColor?: CardColor;
  isPaid: boolean;
}

export interface DashboardData {
  availableMoney: number;        // 今使えるお金
  currentBalance: number;        // 口座残高
  balanceUpdatedAt: string;
  thisMonthDebits: DebitItem[];
  nextMonthDebits: DebitItem[];
  thisMonthTotal: number;
}

// ─── Calendar ────────────────────────────────────────────────────────────────
export interface CalendarDay {
  date: string; // "2026-03-27"
  debits: DebitItem[];
  total: number;
}
