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
  /**
   * Ordinary wallets have no kind. The others hold money apart from the total:
   * debt: what I owe, at or below zero. lent: what someone owes me.
   * goal: savings towards "target".
   */
  kind?: 'debt' | 'lent' | 'goal';
  target?: number;
  /** Pay-back or finish date. */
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
  /** Debts (wallet ids) whose due date gives no notice. */
  silent?: string[];
  /** Categories whose budget goes on to the next month by itself. */
  repeatBudgets?: string[];
  /** Ids of repeats that must not be recorded, such as deleted ones. */
  skippedRepeats?: string[];
  ready: boolean;
  alerts: boolean;
  reminders: boolean;
  /** When to remind each day, as "07:00". Unset: the usual two. */
  reminderTimes?: string[];
  /** The summary on the 28th. It used to go with "reminders". */
  monthly?: boolean;
  /** False turns off the notices of every debt. */
  dueNotices?: boolean;
};
export const reminderTimes = (d: Data) => d.reminderTimes ?? ['07:00', '21:00'];
export const monthlyOn = (d: Data) => d.monthly ?? d.reminders;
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
export const day = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
export const asDate = (s: string) => new Date(s + 'T12:00:00');
export const pretty = (s: string) => s.split('-').reverse().join('/');
/** "Tháng 12" this year, "Tháng 12/2025" for any other year. */
export const monthName = (date: string, today = day()) =>
  'Tháng ' +
  Number(date.slice(5, 7)) +
  (date.slice(0, 4) === today.slice(0, 4) ? '' : '/' + date.slice(0, 4));
const longWeekdays = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];
/** "Thứ Bảy, 19 tháng 12" */
export const greeting = (hour = new Date().getHours()) =>
  'Chào buổi ' +
  (hour < 4 || hour >= 18
    ? 'tối'
    : hour < 11
    ? 'sáng'
    : hour < 14
    ? 'trưa'
    : 'chiều');
export const fullDate = (date: string) =>
  longWeekdays[asDate(date).getDay()] +
  ', ' +
  Number(date.slice(8)) +
  ' tháng ' +
  Number(date.slice(5, 7));
const weekdayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
/** "Hôm nay", "Hôm qua", "T4, 16/12", with the year only when it differs. */
export function dayName(date: string, today = day()) {
  if (date === today) return 'Hôm nay';
  const yesterday = asDate(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date === day(yesterday)) return 'Hôm qua';
  const sameYear = date.slice(0, 4) === today.slice(0, 4);
  return (
    weekdayNames[asDate(date).getDay()] +
    ', ' +
    pretty(sameYear ? date.slice(5) : date)
  );
}
/** "Hôm nay · T2, 21/12": the heading of one day in the history. */
export function dayTitle(date: string, today = day()) {
  const near = dayName(date, today);
  return near.startsWith('Hôm')
    ? near +
        ' · ' +
        weekdayNames[asDate(date).getDay()] +
        ', ' +
        pretty(date.slice(5))
    : near;
}
/** "Tháng 12/2026" */
export const monthTitle = (date: string) => monthName(date, '');
export const fmt = (x: number) =>
  String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const money = (x: number) => fmt(x).replace('-', '−') + ' đ';
/** "1,5 tr", "800 k": for a second line with little room. */
export function shortMoney(x: number) {
  const [size, unit] =
    x >= 1e9 ? [1e9, ' tỷ'] : x >= 1e6 ? [1e6, ' tr'] : [1e3, ' k'];
  if (x < 1e3) return money(x);
  // Rounded down, so it never shows more than there is.
  return String(Math.floor((x / size) * 10) / 10).replace('.', ',') + unit;
}
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2);
export const plus = (e: Entry) => e.kind === 'income' || e.kind === 'withdraw';
export const sum = (list: Entry[]) => list.reduce((a, e) => a + e.amount, 0);
// V1 stored internal transfers alongside ordinary entries. Preserve the original
// records for older backups, but only expose income and expense to the UI.
export const transactions = (d: Data) =>
  d.entries.filter(e => e.kind === 'income' || e.kind === 'expense');

type Ledger = {
  goals: Goal[];
  /** Net movement of each wallet, including old goal money given back. */
  change: Map<string, number>;
  saved: Map<string, number>;
  /** Spending by month and category, keyed "2026-12food". */
  spent: Map<string, number>;
};
// Lists are never changed in place, so totals stay right for as long as the list lives.
const ledgers = new WeakMap<Entry[], Ledger>();
const add = (map: Map<string, number>, key: string, amount: number) =>
  map.set(key, (map.get(key) ?? 0) + amount);

function ledger(d: Data): Ledger {
  const known = ledgers.get(d.entries);
  if (known && known.goals === d.goals) return known;
  const result: Ledger = {
    goals: d.goals,
    change: new Map(),
    saved: new Map(),
    spent: new Map(),
  };
  const perGoal = new Map<string, Map<string, number>>();
  for (const e of d.entries) {
    add(result.change, e.wallet, plus(e) ? e.amount : -e.amount);
    if (e.kind === 'expense')
      add(result.spent, e.date.slice(0, 7) + e.category, e.amount);
    if (e.goal !== undefined) {
      const amount = e.kind === 'deposit' ? e.amount : -e.amount;
      add(result.saved, e.goal, amount);
      let net = perGoal.get(e.goal);
      if (!net) perGoal.set(e.goal, (net = new Map()));
      add(net, e.wallet, amount);
    }
  }
  // Reconcile withdrawals against deposits from the same wallet first.
  // Return the unwithdrawn amount to its source wallets without writing a
  // second refund when a backup is restored or the app restarts.
  for (const goal of d.goals) {
    let remaining = result.saved.get(goal.id) ?? 0;
    for (const [id, n] of perGoal.get(goal.id) ?? []) {
      const refund = Math.min(Math.max(n, 0), remaining);
      add(result.change, id, refund);
      remaining -= refund;
    }
  }
  ledgers.set(d.entries, result);
  return result;
}
export const balance = (d: Data, w: Wallet) =>
  w.opening + (ledger(d).change.get(w.id) ?? 0);
export const saved = (d: Data, g: Goal) => ledger(d).saved.get(g.id) ?? 0;
export const spent = (d: Data, b: Budget) =>
  ledger(d).spent.get(b.month + b.category) ?? 0;
export function upsert<T extends { id: string }>(list: T[], item: T) {
  return list.some(x => x.id === item.id)
    ? list.map(x => (x.id === item.id ? item : x))
    : [item, ...list];
}
function check(ok: unknown, msg = 'Dữ liệu không hợp lệ') {
  if (!ok) throw new Error(msg);
}
const valid = (n: number) => Number.isSafeInteger(n) && n > 0 && n < 1e15;
const realDates = new Set<string>();
function dateOK(s: string) {
  if (realDates.has(s)) return true;
  const ok =
    typeof s === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    day(asDate(s)) === s;
  if (ok) realDates.add(s);
  return ok;
}
const expenseKeys = new Set(Object.keys(expense));
const incomeKeys = new Set(Object.keys(income));
const repeats = new Set(['daily', 'weekly', 'monthly', 'yearly']);
/** Older copies marked a debt with "debt: true". */
export function upgradeWallets(d: Data): Data {
  if (!Array.isArray(d?.wallets)) return d;
  return {
    ...d,
    wallets: d.wallets.map(wallet => {
      const { debt, ...rest } = wallet as Wallet & { debt?: boolean };
      return debt ? { ...rest, kind: 'debt' } : rest;
    }),
  };
}
export function validate(d: Data) {
  check(
    d.profileName === undefined ||
      (typeof d.profileName === 'string' && d.profileName.length <= 80),
  );
  for (const ids of [d.silent, d.skippedRepeats])
    check(
      ids === undefined ||
        (Array.isArray(ids) && ids.every(x => typeof x === 'string')),
    );
  check(
    d.repeatBudgets === undefined ||
      (Array.isArray(d.repeatBudgets) &&
        d.repeatBudgets.every(x => expenseKeys.has(x))),
  );
  check(
    d.reminderTimes === undefined ||
      (Array.isArray(d.reminderTimes) &&
        d.reminderTimes.length > 0 &&
        d.reminderTimes.every(x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x))),
  );
  check(
    [d.monthly, d.dueNotices].every(
      v => v === undefined || typeof v === 'boolean',
    ),
  );
  check(
    d.version === 1 &&
      [d.dark, d.ready, d.alerts, d.reminders].every(
        v => typeof v === 'boolean',
      ),
  );
  for (const list of [d.wallets, d.entries, d.goals, d.budgets]) {
    check(
      Array.isArray(list) &&
        list.every(x => typeof x.id === 'string' && x.id.length) &&
        new Set(list.map(x => x.id)).size === list.length,
    );
  }
  check(d.wallets.some(w => w.id === 'cash'));
  for (const list of [d.wallets, d.goals]) {
    check(
      list.every(x => typeof x.name === 'string' && x.name.trim()),
      'Vui lòng nhập tên',
    );
    check(
      new Set(list.map(x => x.name.trim().toLowerCase())).size === list.length,
      'Tên này đã tồn tại',
    );
  }
  const walletIds = new Set(d.wallets.map(w => w.id));
  const goalIds = new Set(d.goals.map(g => g.id));
  for (const e of d.entries) {
    check(
      e.attachment === undefined ||
        (typeof e.attachment === 'string' && /^file:\/\//.test(e.attachment)),
    );
    check(e.repeat === undefined || repeats.has(e.repeat));
    check(e.repeatUntil === undefined || dateOK(e.repeatUntil));
    check(valid(e.amount), 'Nhập số tiền lớn hơn 0');
    check(
      dateOK(e.date) && typeof e.note === 'string' && walletIds.has(e.wallet),
    );
    check(
      e.kind === 'income' || e.kind === 'expense'
        ? !e.goal &&
            (e.kind === 'income' ? incomeKeys : expenseKeys).has(e.category)
        : ['deposit', 'withdraw'].includes(e.kind) &&
            e.category === e.kind &&
            (e.goal === undefined || goalIds.has(e.goal)),
    );
  }
  for (const w of d.wallets) {
    check(
      (w.kind === undefined ||
        (['debt', 'lent', 'goal'].includes(w.kind) && w.id !== 'cash')) &&
        (w.kind === 'goal' ? valid(w.target ?? 0) : w.target === undefined) &&
        (w.due === undefined || (!!w.kind && dateOK(w.due))) &&
        (w.opening === 0 ||
          valid(w.kind === 'debt' ? -w.opening : w.opening)) &&
        typeof w.note === 'string' &&
        typeof w.type === 'string' &&
        typeof w.color === 'string' &&
        /^#[\da-f]{6}$/i.test(w.color),
      w.kind === 'goal' ? 'Kiểm tra số tiền mục tiêu và ngày' : undefined,
    );
    const left = balance(d, w);
    check(
      w.kind === 'debt' ? left <= 0 : left >= 0,
      w.kind === 'debt'
        ? 'Số tiền vượt quá khoản còn nợ ' + w.name + '.'
        : w.kind === 'lent'
        ? 'Số tiền vượt quá khoản ' + w.name + ' còn nợ bạn.'
        : 'Ví ' +
          w.name +
          ' không đủ tiền. Kiểm tra số dư và các giao dịch liên quan.',
    );
  }
  for (const g of d.goals) {
    check(
      valid(g.target) &&
        (!g.date || dateOK(g.date)) &&
        typeof g.date === 'string',
      'Kiểm tra số tiền mục tiêu và ngày',
    );
    check(saved(d, g) >= 0, 'Mục tiêu cũ đã rút nhiều hơn số để dành');
  }
  for (const b of d.budgets)
    check(
      expenseKeys.has(b.category) && valid(b.limit) && dateOK(b.month + '-01'),
      'Kiểm tra hạn mức và danh mục',
    );
  check(
    new Set(d.budgets.map(b => b.month + b.category)).size === d.budgets.length,
    'Danh mục đã có ngân sách tháng này',
  );
  check(
    Number.isSafeInteger(
      sum(d.entries) + d.wallets.reduce((n, w) => n + Math.abs(w.opening), 0),
    ),
    'Tổng tiền vượt giới hạn',
  );
  return d;
}
/** "Còn 3 ngày", "Đến hạn hôm nay", "Quá hạn 2 ngày" */
export function dueText(due: string, today = day()) {
  const days = Math.round(
    (asDate(due).getTime() - asDate(today).getTime()) / 86_400_000,
  );
  return days > 0
    ? 'Còn ' + days + ' ngày'
    : days === 0
    ? 'Đến hạn hôm nay'
    : 'Quá hạn ' + -days + ' ngày';
}
/** One unpaid debt, as Home and the notices list it. */
export type DebtPerson = {
  id: string;
  name: string;
  /** lent: they owe me; debt: I owe them. */
  kind: 'lent' | 'debt';
  amount: number;
  due?: string;
};
/** "20/12", with the year when it is not this one. */
export const shortDate = (date: string, today: string) =>
  pretty(date.slice(0, 4) === today.slice(0, 4) ? date.slice(5) : date);
