import { walletColors } from '../theme/colors';

export const expense = {
  food: 'Ăn uống',
  shopping: 'Mua sắm',
  transport: 'Đi lại',
  utilities: 'Hóa đơn',
  housing: 'Nhà ở',
  entertainment: 'Giải trí',
  subscription: 'Gói dịch vụ',
  health: 'Sức khỏe',
  education: 'Học tập',
  relationships: 'Bạn bè',
  family: 'Gia đình',
  other_expense: 'Chi khác',
};
export const income = {
  salary: 'Lương',
  side_hustle: 'Làm thêm',
  investment_income: 'Đầu tư',
  allowance_gift: 'Quà tặng',
  other_income: 'Thu khác',
};
export const labels: Record<string, string> = {
  ...expense,
  ...income,
};
export type Wallet = {
  id: string;
  name: string;
  opening: number;
  color: string;
  note: string;
  type: string;
  kind?: 'debt' | 'lent' | 'goal';
  target?: number;
  due?: string;
};
export type Entry = {
  id: string;
  wallet: string;
  kind: 'expense' | 'income' | 'deposit' | 'withdraw';
  amount: number;
  date: string;
  category: string;
  note: string;
  goal?: string;
  attachment?: string;
  repeat?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  repeatUntil?: string;
  repeatSource?: string;
};
export type Goal = { id: string; name: string; target: number; date: string };
export type Budget = {
  id: string;
  category: string;
  limit: number;
  month: string;
};
export type Data = {
  version: 1;
  wallets: Wallet[];
  entries: Entry[];
  goals: Goal[];
  budgets: Budget[];
  dark: boolean;
  themeMode?: 'system';
  profileName?: string;
  repeatBudgets?: string[];
  skippedRepeats?: string[];
  ready: boolean;
  alerts: boolean;
  reminders: boolean;
  reminderTimes?: string[];
  monthly?: boolean;
  dueNotices?: boolean;
  silent?: string[];
};
export const initial: Data = {
  version: 1,
  wallets: [
    {
      id: 'cash',
      name: 'Tiền mặt',
      type: 'Tiền mặt',
      opening: 0,
      color: walletColors.cash,
      note: '',
    },
  ],
  entries: [],
  goals: [],
  budgets: [],
  dark: false,
  ready: false,
  alerts: false,
  reminders: false,
};
export const onlineWallet = (opening = 0): Wallet => ({
  id: 'online',
  name: 'Tiền điện tử',
  type: 'Tiền online',
  opening,
  color: walletColors.online,
  note: '',
});
export const plain = (d: Data) => d.wallets.filter(w => !w.kind);
export type DebtPerson = {
  id: string;
  name: string;
  kind: 'lent' | 'debt';
  amount: number;
  due?: string;
};
